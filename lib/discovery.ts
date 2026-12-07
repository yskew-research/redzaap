import 'server-only';
import { Resolver } from 'node:dns/promises';
import { randomBytes } from 'node:crypto';
import { isPrivateAddress } from './target';

/**
 * Passive attack surface discovery.
 * Sources: certificate transparency (crt.sh) and public DNS resolvers.
 * Nothing here connects to the target's own servers, so it is safe to run
 * before ownership is verified.
 */

export type Severity = 'high' | 'medium' | 'low' | 'info';

export type DiscoveredHost = {
  name: string;
  ips: string[];
  cname: string | null;
};

export type Exposure = {
  id: string;
  severity: Severity;
  title: string;
  asset: string;
  detail: string;
};

export type DiscoveryResult = {
  rootDomain: string;
  startedAt: string;
  durationMs: number;
  sources: { certificateTransparency: 'ok' | 'unavailable'; dns: 'ok' };
  subdomains: string[];
  hosts: DiscoveredHost[];
  exposures: Exposure[];
  counts: { subdomains: number; liveHosts: number; ipAddresses: number; exposures: number };
};

const MAX_NAMES = 250;
const CONCURRENCY = 16;

const WORDLIST = [
  'www', 'app', 'api', 'mail', 'smtp', 'webmail', 'portal', 'admin', 'dashboard', 'login', 'auth', 'sso', 'id',
  'staging', 'stage', 'dev', 'test', 'qa', 'uat', 'sandbox', 'beta', 'demo', 'preview',
  'vpn', 'remote', 'git', 'gitlab', 'jenkins', 'ci', 'grafana', 'kibana', 'status', 'docs', 'help', 'support',
  'cdn', 'static', 'assets', 'files', 'upload', 'shop', 'blog', 'm', 'old', 'legacy', 'internal', 'intranet',
];

const TAKEOVER_SUFFIXES = [
  's3.amazonaws.com', 's3-website', 'cloudfront.net', 'elasticbeanstalk.com', 'herokuapp.com', 'herokudns.com',
  'azurewebsites.net', 'cloudapp.net', 'cloudapp.azure.com', 'trafficmanager.net', 'blob.core.windows.net',
  'azureedge.net', 'github.io', 'gitlab.io', 'bitbucket.io', 'netlify.app', 'netlify.com', 'pantheonsite.io',
  'ghost.io', 'myshopify.com', 'readme.io', 'zendesk.com', 'surge.sh', 'fastly.net', 'helpscoutdocs.com',
  'wpengine.com', 'unbouncepages.com', 'webflow.io', 'fly.dev', 'onrender.com',
];

const NON_PROD = /(^|[.-])(staging|stage|stg|dev|develop|development|test|testing|qa|uat|sandbox|preview|demo|beta|preprod)([.-]|\d|$)/;
const ADMIN_HIGH = /(^|[.-])(admin|administrator|jenkins|grafana|kibana|phpmyadmin|cpanel|whm|plesk|prometheus|rabbitmq|elastic|argocd|portainer)([.-]|\d|$)/;
const ADMIN_LOW = /(^|[.-])(vpn|remote|webmail|sso|gitlab|git|jira|confluence|internal|intranet)([.-]|\d|$)/;

function resolver(): Resolver {
  const r = new Resolver({ timeout: 3000, tries: 2 });
  r.setServers(['1.1.1.1', '8.8.8.8', '9.9.9.9']);
  return r;
}

async function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([p, new Promise<never>((_, rej) => { t = setTimeout(() => rej(new Error('timeout')), ms); })]);
  } finally {
    if (t) clearTimeout(t);
  }
}

async function pool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]);
    }
  });
  await Promise.all(workers);
  return out;
}

/** Subdomains seen in public TLS certificates. */
export async function certificateTransparency(root: string): Promise<string[] | null> {
  try {
    const res = await withTimeout(
      fetch(`https://crt.sh/?q=${encodeURIComponent('%.' + root)}&output=json`, {
        headers: { 'User-Agent': 'RedZaap-Discovery/1.0 (+https://redzaap.example)' },
        cache: 'no-store',
      }),
      25_000,
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as { name_value?: string }[];
    const names = new Set<string>();
    for (const row of rows) {
      for (const n of String(row.name_value || '').split('\n')) {
        const name = n.trim().toLowerCase().replace(/^\*\./, '');
        if (name && (name === root || name.endsWith('.' + root)) && /^[a-z0-9.-]+$/.test(name)) names.add(name);
      }
    }
    return [...names];
  } catch {
    return null;
  }
}

async function lookup(r: Resolver, name: string): Promise<DiscoveredHost & { cnameDangling: boolean }> {
  let cname: string | null = null;
  let cnameDangling = false;
  try {
    const c = await r.resolveCname(name);
    cname = c[0]?.toLowerCase().replace(/\.$/, '') ?? null;
  } catch { /* no CNAME */ }

  const ips: string[] = [];
  const v4 = await r.resolve4(name).catch((e: NodeJS.ErrnoException) => e);
  if (Array.isArray(v4)) ips.push(...v4);
  const v6 = await r.resolve6(name).catch(() => [] as string[]);
  ips.push(...v6);

  if (cname && !ips.length && v4 instanceof Error && (v4.code === 'ENOTFOUND' || v4.code === 'ENODATA')) {
    cnameDangling = true;
  }
  return { name, ips, cname, cnameDangling };
}

async function txt(r: Resolver, name: string): Promise<string[]> {
  try {
    return (await r.resolveTxt(name)).map((chunks) => chunks.join(''));
  } catch {
    return [];
  }
}

export function mailExposures(root: string, rootTxt: string[], dmarcTxt: string[]): Exposure[] {
  const out: Exposure[] = [];
  const spf = rootTxt.find((t) => t.toLowerCase().startsWith('v=spf1'));
  if (!spf) {
    out.push({ id: 'spf-missing', severity: 'medium', title: 'No SPF record', asset: root, detail: 'Without SPF, anyone can send email that claims to come from this domain. It makes phishing your customers and staff easier.' });
  } else if (/\+all\b/i.test(spf)) {
    out.push({ id: 'spf-plus-all', severity: 'high', title: 'SPF allows any sender (+all)', asset: root, detail: 'The SPF record authorises every server on the internet to send mail as this domain.' });
  } else if (/\?all\b/i.test(spf)) {
    out.push({ id: 'spf-neutral', severity: 'low', title: 'SPF is neutral (?all)', asset: root, detail: 'Receivers are told to make no judgement about unlisted senders, so spoofed mail is rarely rejected.' });
  }

  const dmarc = dmarcTxt.find((t) => t.toLowerCase().startsWith('v=dmarc1'));
  if (!dmarc) {
    out.push({ id: 'dmarc-missing', severity: 'medium', title: 'No DMARC policy', asset: `_dmarc.${root}`, detail: 'Mail providers have no instruction to reject email that spoofs this domain, and you get no reports when it happens.' });
  } else if (/\bp=none\b/i.test(dmarc)) {
    out.push({ id: 'dmarc-none', severity: 'low', title: 'DMARC is monitoring only (p=none)', asset: `_dmarc.${root}`, detail: 'Spoofed mail is reported but still delivered. Move to quarantine or reject once reports look clean.' });
  }
  return out;
}

export function hostExposures(hosts: (DiscoveredHost & { cnameDangling: boolean })[]): Exposure[] {
  const out: Exposure[] = [];
  for (const h of hosts) {
    const label = h.name;
    if (h.cname && h.cnameDangling && TAKEOVER_SUFFIXES.some((s) => h.cname!.includes(s))) {
      out.push({ id: `takeover:${label}`, severity: 'high', title: 'Possible subdomain takeover', asset: label, detail: `Points to ${h.cname}, which no longer exists. Someone else may be able to claim that resource and serve content on your domain.` });
      continue;
    }
    if (!h.ips.length) continue;
    const priv = h.ips.filter(isPrivateAddress);
    if (priv.length && priv.length === h.ips.length) {
      out.push({ id: `private-ip:${label}`, severity: 'low', title: 'Internal IP address in public DNS', asset: label, detail: `Resolves to ${priv[0]}. This reveals internal network layout to anyone who looks.` });
      continue;
    }
    const sub = label.split('.').slice(0, -2).join('.');
    if (NON_PROD.test(sub)) {
      out.push({ id: `nonprod:${label}`, severity: 'medium', title: 'Non-production environment is publicly reachable', asset: label, detail: 'Staging and test environments often run older code, debug settings and test accounts. They are a common first foothold.' });
    } else if (ADMIN_HIGH.test(sub)) {
      out.push({ id: `admin:${label}`, severity: 'medium', title: 'Administrative interface exposed', asset: label, detail: 'Admin and operations tools reachable from the internet are prime targets for credential stuffing and known exploits.' });
    } else if (ADMIN_LOW.test(sub)) {
      out.push({ id: `access:${label}`, severity: 'low', title: 'Remote-access or internal service exposed', asset: label, detail: 'Worth confirming it requires strong authentication and is meant to be public.' });
    }
  }
  return out;
}

const SEVERITY_ORDER: Record<Severity, number> = { high: 0, medium: 1, low: 2, info: 3 };

export async function runDiscovery(rootDomain: string, extraHost?: string): Promise<DiscoveryResult> {
  const started = Date.now();
  const r = resolver();

  const ct = await certificateTransparency(rootDomain);
  const candidates = new Set<string>([rootDomain, ...WORDLIST.map((w) => `${w}.${rootDomain}`)]);
  if (extraHost) candidates.add(extraHost);
  for (const n of ct ?? []) candidates.add(n);
  const names = [...candidates].slice(0, MAX_NAMES);

  const looked = await pool(names, CONCURRENCY, (n) => lookup(r, n));
  const found = looked.filter((h) => h.ips.length || h.cname);

  // Wildcard DNS makes every wordlist guess resolve; drop guesses that only match the wildcard.
  const wildcard = await lookup(r, `${randomBytes(6).toString('hex')}.${rootDomain}`);
  const wildcardIps = new Set(wildcard.ips);
  const ctSet = new Set(ct ?? []);
  const kept = wildcardIps.size
    ? found.filter((h) => ctSet.has(h.name) || h.name === rootDomain || h.name === extraHost || !h.ips.every((ip) => wildcardIps.has(ip)))
    : found;

  const [rootTxt, dmarcTxt] = await Promise.all([txt(r, rootDomain), txt(r, `_dmarc.${rootDomain}`)]);

  const exposures = [...hostExposures(kept), ...mailExposures(rootDomain, rootTxt, dmarcTxt)];
  if (wildcardIps.size) {
    exposures.push({ id: 'wildcard', severity: 'info', title: 'Wildcard DNS is enabled', asset: `*.${rootDomain}`, detail: 'Every subdomain resolves, which can hide forgotten hosts and makes some takeover attacks easier.' });
  }
  exposures.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

  const hosts: DiscoveredHost[] = kept
    .map(({ name, ips, cname }) => ({ name, ips: [...new Set(ips)].slice(0, 8), cname }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const ipSet = new Set(hosts.flatMap((h) => h.ips));
  const subdomains = [...new Set([...kept.map((h) => h.name), ...(ct ?? [])])].sort();

  return {
    rootDomain,
    startedAt: new Date(started).toISOString(),
    durationMs: Date.now() - started,
    sources: { certificateTransparency: ct ? 'ok' : 'unavailable', dns: 'ok' },
    subdomains,
    hosts,
    exposures,
    counts: {
      subdomains: subdomains.length,
      liveHosts: hosts.filter((h) => h.ips.length).length,
      ipAddresses: ipSet.size,
      exposures: exposures.filter((e) => e.severity !== 'info').length,
    },
  };
}
