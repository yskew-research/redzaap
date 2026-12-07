import 'server-only';
import { Resolver, lookup } from 'node:dns/promises';
import { db, type Engagement, type VerifyMethod } from './db';
import { newRef, newSecret, safeEqual } from './ids';
import { parseTarget, isPrivateAddress } from './target';
import { runDiscovery } from './discovery';
import { sendEmail, notifyTeam } from './email';
import { discoveryReportEmail, discoveryFailedEmail, approvalRequestEmail, verifiedEmail } from './emails';
import { site } from './config';
import type { EngagementInput } from './validation';

export class UserError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export function verifyUrl(e: Pick<Engagement, 'ref' | 'accessKey'>): string {
  return `${site.url}/verify/${e.ref}?k=${encodeURIComponent(e.accessKey)}`;
}

export function verificationRecord(e: Pick<Engagement, 'verifyToken'>): string {
  return `redzaap-verify=${e.verifyToken}`;
}

/* ---------------- Create ---------------- */

export async function createEngagement(
  input: EngagementInput,
  meta: { ip: string | null; userAgent: string | null },
): Promise<Engagement> {
  const parsed = parseTarget(input.target);
  if (!parsed) {
    throw new UserError('Enter a public domain or URL, like app.yourcompany.com. IP addresses and internal names aren’t accepted.');
  }

  const recent = await db().countRecentByEmailOrIp(input.email, meta.ip, 60);
  if (recent >= 5) {
    throw new UserError('You’ve submitted several targets in the last hour. Try again later, or contact us to test more at once.', 429);
  }

  return db().createEngagement({
    ref: newRef(),
    type: input.type,
    target: input.target.slice(0, 300),
    host: parsed.host,
    rootDomain: parsed.rootDomain,
    email: input.email,
    accessKey: newSecret(24),
    verifyToken: newSecret(18),
    ip: meta.ip,
    userAgent: meta.userAgent?.slice(0, 300) ?? null,
  });
}

/* ---------------- Discovery (runs after the response) ---------------- */

export async function performDiscovery(ref: string): Promise<void> {
  const e = await db().getEngagement(ref);
  if (!e) return;

  await notifyTeam(`New target: ${e.host}`, { Ref: e.ref, Type: e.type, Target: e.target, Email: e.email, IP: e.ip });

  try {
    const result = await runDiscovery(e.rootDomain, e.host);
    const resolvedAnything = result.hosts.length > 0;
    await db().updateEngagement(ref, {
      discovery: result,
      status: resolvedAnything ? 'reported' : 'discovery_failed',
      reportedAt: new Date(),
      discoveryError: resolvedAnything ? null : 'No hosts resolved',
    });
    const mail = resolvedAnything
      ? discoveryReportEmail({ ref: e.ref, email: e.email, host: e.host, result, verifyUrl: verifyUrl(e) })
      : discoveryFailedEmail({ ref: e.ref, email: e.email, host: e.host, verifyUrl: verifyUrl(e) });
    await sendEmail(mail);
  } catch (err) {
    console.error('[redzaap] discovery failed', ref, err);
    await db().updateEngagement(ref, { status: 'discovery_failed', discoveryError: (err as Error).message.slice(0, 500) });
    await sendEmail(discoveryFailedEmail({ ref: e.ref, email: e.email, host: e.host, verifyUrl: verifyUrl(e) }));
  }
}

/* ---------------- Access ---------------- */

export async function getEngagementForKey(ref: string, key: string | null | undefined): Promise<Engagement | null> {
  if (!/^RZ-[A-Z0-9]{4,10}$/.test(ref)) return null;
  const e = await db().getEngagement(ref);
  if (!e || !safeEqual(e.accessKey, key ?? '')) return null;
  return e;
}

/* ---------------- Verification ---------------- */

export type VerifyOutcome =
  | { state: 'verified'; message: string }
  | { state: 'pending'; message: string }
  | { state: 'not_found'; message: string };

const isVerified = (e: Engagement) => e.verifiedAt !== null;

async function markVerified(e: Engagement, method: VerifyMethod) {
  if (isVerified(e)) return;
  await db().updateEngagement(e.ref, { status: 'verified', verifiedAt: new Date(), verifyMethod: method, approvalToken: null });
  await sendEmail(verifiedEmail({ ref: e.ref, email: e.email, root: e.rootDomain, verifyUrl: verifyUrl(e) }));
  await notifyTeam(`Verified: ${e.rootDomain}`, { Ref: e.ref, Method: method, Email: e.email, Target: e.target });
}

async function checkDns(e: Engagement): Promise<boolean> {
  const r = new Resolver({ timeout: 4000, tries: 2 });
  r.setServers(['1.1.1.1', '8.8.8.8']);
  const expected = verificationRecord(e);
  for (const name of new Set([e.rootDomain, e.host])) {
    try {
      const records = (await r.resolveTxt(name)).map((c) => c.join('').trim());
      if (records.includes(expected)) return true;
    } catch {
      /* keep trying the next name */
    }
  }
  return false;
}

async function fetchVerificationFile(host: string): Promise<string | null> {
  // Refuse anything that resolves to a private or internal address (SSRF guard).
  const addrs = await lookup(host, { all: true }).catch(() => []);
  if (!addrs.length || addrs.some((a) => isPrivateAddress(a.address))) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`https://${host}/.well-known/redzaap-verify.txt`, {
      redirect: 'manual',
      signal: controller.signal,
      cache: 'no-store',
      headers: { 'User-Agent': 'RedZaap-Verify/1.0' },
    });
    if (!res.ok) return null;
    const body = (await res.text()).slice(0, 2048);
    return body;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function checkFile(e: Engagement): Promise<boolean> {
  const expected = verificationRecord(e);
  for (const host of new Set([e.rootDomain, e.host, `www.${e.rootDomain}`])) {
    const body = await fetchVerificationFile(host);
    if (body && body.trim().split(/\s+/).includes(expected)) return true;
  }
  return false;
}

export async function verifyOwnership(
  e: Engagement,
  method: VerifyMethod,
  mailbox?: string,
): Promise<VerifyOutcome> {
  if (isVerified(e)) return { state: 'verified', message: 'Already verified. Book your scoping call below.' };

  if (method === 'dns') {
    if (await checkDns(e)) {
      await markVerified(e, 'dns');
      return { state: 'verified', message: 'Verified by DNS. Book your scoping call below.' };
    }
    return { state: 'not_found', message: 'We couldn’t find the TXT record yet. DNS changes can take a few minutes to appear. Try again shortly.' };
  }

  if (method === 'file') {
    if (await checkFile(e)) {
      await markVerified(e, 'file');
      return { state: 'verified', message: 'Verified by file. Book your scoping call below.' };
    }
    return { state: 'not_found', message: `We couldn’t read the file at https://${e.rootDomain}/.well-known/redzaap-verify.txt, or its content didn’t match.` };
  }

  // email
  const local = mailbox || 'admin';
  const to = `${local}@${e.rootDomain}`;
  const token = newSecret(24);
  await db().updateEngagement(e.ref, { approvalToken: token, approvalEmail: to });
  await sendEmail(
    approvalRequestEmail({
      ref: e.ref,
      to,
      root: e.rootDomain,
      requester: e.email,
      approveUrl: `${site.url}/approve/${e.ref}?t=${encodeURIComponent(token)}`,
    }),
  );
  return { state: 'pending', message: `We sent an approval link to ${to}. Once someone there approves it, this page updates and we email you.` };
}

/** For the approval page: only reveals the engagement when the token matches. */
export async function getEngagementForApproval(ref: string, token: string | null | undefined): Promise<Engagement | null> {
  if (!/^RZ-[A-Z0-9]{4,10}$/.test(ref)) return null;
  const e = await db().getEngagement(ref);
  if (!e) return null;
  if (isVerified(e)) return e;
  return safeEqual(e.approvalToken, token ?? '') ? e : null;
}

export async function approveByEmail(ref: string, token: string): Promise<Engagement | null> {
  const e = await db().getEngagement(ref);
  if (!e) return null;
  if (isVerified(e)) return e;
  if (!safeEqual(e.approvalToken, token)) return null;
  await markVerified(e, 'email');
  return e;
}
