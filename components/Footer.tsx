import Link from 'next/link';
import Logo from './Logo';
import { site } from '@/lib/config';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <div className="footer-brand">
          <Link className="brand" href="/" aria-label="RedZaap home">
            <Logo />
          </Link>
          <p>AI-powered penetration testing and attack surface discovery, delivered as a service. Proven findings, human sign-off, retest included.</p>
        </div>
        <nav className="footer-cols" aria-label="Footer">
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
            <strong>Contact</strong>
            <Link href="/contact">Talk to an engineer</Link>
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </div>
        </nav>
      </div>
      <div className="wrap footer-bottom">
        <span>© {new Date().getFullYear()} RedZaap</span>
        <span>Authorized targets only · ownership verified before any active test</span>
      </div>
    </footer>
  );
}
