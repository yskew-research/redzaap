/** Public settings, safe to use in client components. */
export const site = {
  name: 'RedZaap',
  url: (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  /** One address for everything: contact, security reports and privacy requests. */
  contactEmail: 'security@redzaap.com',
  securityEmail: 'security@redzaap.com',
  privacyEmail: 'security@redzaap.com',
  schedulingUrl: process.env.NEXT_PUBLIC_SCHEDULING_URL || '',
};

export const nav = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/sample-report', label: 'Sample report' },
  { href: '/rules-of-engagement', label: 'Rules of engagement' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];
