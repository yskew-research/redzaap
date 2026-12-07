import Link from 'next/link';
import { site } from '@/lib/config';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-brand">
          <Link className="brand" href="/">
            <span className="brand-mark" aria-hidden="true" />
            redzaap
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
        <p className="footer-legal">© {new Date().getFullYear()} RedZaap. [Certifications]</p>
      </div>
    </footer>
  );
}
