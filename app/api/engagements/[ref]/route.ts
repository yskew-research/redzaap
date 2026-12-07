import { NextResponse } from 'next/server';
import { getEngagementForKey } from '@/lib/engagements';

export const runtime = 'nodejs';

/** Lightweight status for the verify page to poll. Requires the access key. */
export async function GET(req: Request, { params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const key = new URL(req.url).searchParams.get('k');
  const e = await getEngagementForKey(ref, key);
  if (!e) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(
    { ref: e.ref, status: e.status, verified: e.verifiedAt !== null, verifyMethod: e.verifyMethod },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
