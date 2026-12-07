import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="wrap">
      <section className="page-hero center" aria-labelledby="nf-title" style={{ paddingTop: 120, paddingBottom: 40 }}>
        <span className="tag tag-plain">404 · not found</span>
        <h1 id="nf-title" className="display">
          <span className="grad">This page isn’t here.</span> <span className="grad-red">Your target could be.</span>
        </h1>
        <p className="lede">The link may be old, mistyped or expired. Head home, or submit a target and get your attack surface report in minutes.</p>
        <div className="btn-row" style={{ justifyContent: 'center' }}>
          <Link className="btn btn-primary" href="/#start">Submit a target <ArrowRight className="arrow" aria-hidden="true" /></Link>
          <Link className="btn btn-outline" href="/">Go home</Link>
        </div>
      </section>
    </div>
  );
}
