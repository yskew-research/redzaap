import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Reveal from '@/components/Reveal';
import { site } from '@/lib/config';
import './globals.css';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-geist-mono',
  display: 'swap',
});

const description =
  'Send us a target. A swarm of AI agents tests it in parallel, every finding is proven and verified by a security engineer, and the reports come to your inbox.';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'RedZaap — AI-powered penetration testing as a service',
    template: '%s — RedZaap',
  },
  description,
  applicationName: 'RedZaap',
  keywords: ['penetration testing', 'pentest', 'AI pentesting', 'attack surface discovery', 'SOC 2 pentest', 'API security testing'],
  openGraph: { type: 'website', siteName: 'RedZaap', title: 'RedZaap — AI-powered penetration testing as a service', description },
  twitter: { card: 'summary_large_image', title: 'RedZaap — AI-powered penetration testing as a service', description },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = { themeColor: '#07080B', colorScheme: 'dark' };

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'RedZaap',
  url: site.url,
  logo: `${site.url}/logo-mark.svg`,
  email: site.contactEmail,
  description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Enables scroll-reveal styles only when JS runs, so content never hides without it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <div className="backdrop" aria-hidden="true" />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Reveal />
      </body>
    </html>
  );
}
