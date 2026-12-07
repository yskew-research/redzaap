import { NextResponse, after } from 'next/server';
import { engagementInput, firstError } from '@/lib/validation';
import { createEngagement, performDiscovery, UserError } from '@/lib/engagements';
import { allow, clientIp } from '@/lib/rate-limit';
import { newRef } from '@/lib/ids';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (!allow(`eng:${ip ?? 'unknown'}`, 10, 10 * 60_000)) {
    return NextResponse.json({ error: 'Too many requests. Wait a few minutes and try again.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Send the form as JSON.' }, { status: 400 });
  }

  // Honeypot filled in: pretend it worked, store nothing.
  if (body && typeof body === 'object' && 'website' in body && (body as { website?: string }).website) {
    return NextResponse.json({ ref: newRef() }, { status: 201 });
  }

  const parsed = engagementInput.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  }

  try {
    const engagement = await createEngagement(parsed.data, { ip, userAgent: req.headers.get('user-agent') });
    // Discovery takes up to a minute; run it after the response is sent.
    after(() => performDiscovery(engagement.ref));
    return NextResponse.json({ ref: engagement.ref, host: engagement.host }, { status: 201 });
  } catch (err) {
    if (err instanceof UserError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error('[redzaap] create engagement failed', err);
    return NextResponse.json({ error: 'Something went wrong on our side. Try again in a minute.' }, { status: 500 });
  }
}
