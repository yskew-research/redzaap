import { NextResponse, type NextRequest } from 'next/server';

/** Basic auth for /admin. User name "admin", password from ADMIN_PASSWORD. */
export function middleware(req: NextRequest) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return new NextResponse('Not found', { status: 404 });

  const header = req.headers.get('authorization') || '';
  const [scheme, encoded] = header.split(' ');
  if (scheme === 'Basic' && encoded) {
    try {
      const [user, ...rest] = atob(encoded).split(':');
      if (user === 'admin' && constantTimeEqual(rest.join(':'), password)) return NextResponse.next();
    } catch {
      /* fall through */
    }
  }
  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="RedZaap admin", charset="UTF-8"' },
  });
}

function constantTimeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export const config = { matcher: ['/admin/:path*'] };
