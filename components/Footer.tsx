import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import Logo from './Logo';
import { site } from '@/lib/config';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <div className="footer-brand">
          <Link className="brand" href="/" aria-label="RedZaap home">
            <Logo id="ftr" />
          </Link>
          <p>AI-powered penetration testing and attack surface discovery, delivered as a service.</p>
        </div>
        <div className="footer-cols">
          <div>
            <strong>Service</strong>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/sample-report">Sample report</Link>
            <Link href="/#faq">FAQ</Link>
          </div>
          <div>
            <strong>Trust</strong>
            <Link href="/rules-of-engagement">Rules of engagement</Link>
            <Link href="/responsible-disclosure">Responsible disclosure</Link>
            <Link href="/privacy">Privacy</Link>
          </div>
          <div>
            <strong>Company</strong>
            <Link href="/contact">Contact</Link>
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </div>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} RedZaap. All rights reserved.</span>
        <span><ShieldCheck aria-hidden="true" /> Authorized targets only. Ownership verified before any active test.</span>
      </div>
    </footer>
  );
}
