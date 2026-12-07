/**
 * Target parsing and safety checks.
 * Only public DNS names are accepted: no IP literals, no internal names.
 * This keeps discovery and file verification from being pointed at
 * private infrastructure (SSRF).
 */

const MULTI_PART_SUFFIXES = new Set([
  'co.uk', 'org.uk', 'ac.uk', 'gov.uk', 'me.uk', 'ltd.uk', 'plc.uk',
  'com.au', 'net.au', 'org.au', 'edu.au', 'gov.au',
  'co.in', 'net.in', 'org.in', 'firm.in', 'gen.in', 'ind.in',
  'co.nz', 'org.nz', 'co.za', 'org.za', 'co.jp', 'ne.jp', 'or.jp',
  'com.br', 'com.mx', 'com.ar', 'com.sg', 'com.my', 'com.hk', 'com.tr', 'com.cn',
  'co.kr', 'co.id', 'co.il', 'com.ph', 'com.vn', 'com.pk', 'com.ng', 'com.eg',
]);

const BLOCKED_SUFFIXES = ['localhost', 'local', 'internal', 'intranet', 'lan', 'home', 'corp', 'test', 'example', 'invalid', 'onion'];

export type ParsedTarget = {
  /** host as given, lower-cased, without scheme, path or port */
  host: string;
  /** registrable domain used for discovery, e.g. acme.co.uk */
  rootDomain: string;
};

export function parseTarget(input: string): ParsedTarget | null {
  let raw = String(input || '').trim().toLowerCase();
  if (!raw || raw.length > 253) return null;
  raw = raw.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  raw = raw.replace(/^[^@/]*@/, ''); // strip credentials
  raw = raw.replace(/[/?#].*$/, '');
  raw = raw.replace(/:\d+$/, '');
  raw = raw.replace(/\.$/, '');

  if (!/^[a-z0-9.-]+$/.test(raw)) return null;
  if (/^\d+(\.\d+){3}$/.test(raw)) return null; // IPv4 literal
  const labels = raw.split('.');
  if (labels.length < 2) return null;
  if (labels.some((l) => !l || l.length > 63 || l.startsWith('-') || l.endsWith('-'))) return null;
  const tld = labels[labels.length - 1];
  if (!/^[a-z]{2,63}$|^xn--[a-z0-9-]+$/.test(tld)) return null;
  if (BLOCKED_SUFFIXES.includes(tld)) return null;

  return { host: raw, rootDomain: rootDomainOf(raw) };
}

export function rootDomainOf(host: string): string {
  const labels = host.split('.');
  if (labels.length <= 2) return host;
  const lastTwo = labels.slice(-2).join('.');
  if (MULTI_PART_SUFFIXES.has(lastTwo) && labels.length >= 3) return labels.slice(-3).join('.');
  return lastTwo;
}

/** True for addresses that must never be fetched server-side. */
export function isPrivateAddress(ip: string): boolean {
  if (ip.includes(':')) {
    const v6 = ip.toLowerCase();
    if (v6 === '::1' || v6 === '::') return true;
    if (v6.startsWith('fc') || v6.startsWith('fd')) return true; // unique local
    if (v6.startsWith('fe80')) return true; // link local
    const mapped = v6.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    return mapped ? isPrivateAddress(mapped[1]) : false;
  }
  const p = ip.split('.').map(Number);
  if (p.length !== 4 || p.some((n) => Number.isNaN(n))) return true;
  const [a, b] = p;
  return (
    a === 0 || a === 10 || a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}
