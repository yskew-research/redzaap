/** Public settings, safe to use in client components. */
export const site = {
  name: 'RedZaap',
  url: (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  contactEmail: 'hello@redzaap.example',
  securityEmail: 'security@redzaap.example',
  privacyEmail: 'privacy@redzaap.example',
  schedulingUrl: process.env.NEXT_PUBLIC_SCHEDULING_URL || '',
  eta: {
    report: process.env.NEXT_PUBLIC_REPORT_ETA || '[X] minutes',
    scoping: process.env.NEXT_PUBLIC_SCOPING_ETA || '[X] hours',
    pentest: process.env.NEXT_PUBLIC_PENTEST_ETA || '[X] days',
  },
};

export const nav = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/sample-report', label: 'Sample report' },
  { href: '/rules-of-engagement', label: 'Rules of engagement' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];
