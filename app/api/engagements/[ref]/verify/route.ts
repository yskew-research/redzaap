import { NextResponse } from 'next/server';
import { verifyInput, firstError } from '@/lib/validation';
import { getEngagementForKey, verifyOwnership } from '@/lib/engagements';
import { allow } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Send the request as JSON.' }, { status: 400 });
  }
  const parsed = verifyInput.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });

  const e = await getEngagementForKey(ref, parsed.data.key);
  if (!e) return NextResponse.json({ error: 'This verification link is not valid.' }, { status: 404 });

  if (!allow(`verify:${ref}`, 20, 10 * 60_000)) {
    return NextResponse.json({ error: 'Too many checks. Wait a few minutes and try again.' }, { status: 429 });
  }
  if (parsed.data.method === 'email' && !allow(`approve-mail:${ref}`, 3, 60 * 60_000)) {
    return NextResponse.json({ error: 'We’ve already sent a few approval emails. Check that mailbox, or try DNS instead.' }, { status: 429 });
  }

  try {
    const outcome = await verifyOwnership(e, parsed.data.method, parsed.data.mailbox);
    return NextResponse.json(outcome);
  } catch (err) {
    console.error('[redzaap] verify failed', ref, err);
    return NextResponse.json({ error: 'We couldn’t run the check right now. Try again in a minute.' }, { status: 500 });
  }
}
