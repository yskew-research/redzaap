import { NextResponse } from 'next/server';
import { z } from 'zod';
import { approveByEmail } from '@/lib/engagements';
import { allow, clientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const schema = z.object({ token: z.string().min(10).max(100) });

/** Called by the approval page's button. POST only, so link scanners can't approve. */
export async function POST(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!allow(`approve:${clientIp(req.headers) ?? 'unknown'}`, 20, 10 * 60_000)) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  const e = await approveByEmail(ref, parsed.data.token);
  if (!e) return NextResponse.json({ error: 'This approval link is not valid or has already been used.' }, { status: 404 });
  return NextResponse.json({ approved: true, root: e.rootDomain });
}
