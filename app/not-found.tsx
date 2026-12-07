import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap">
      <section className="page-hero" aria-labelledby="nf-title" style={{ paddingBottom: 40 }}>
        <span className="tag">404</span>
        <h1 id="nf-title" className="display">
          This page isn’t here. <span className="red">Your target could be.</span>
        </h1>
        <p className="lede">The link may be old, mistyped or expired. Head back home, or submit a target and get your attack surface report in minutes.</p>
        <div className="chips">
          <Link className="btn btn-primary" href="/#start">Submit a target</Link>
          <Link className="btn btn-outline" href="/">Go home</Link>
        </div>
      </section>
    </div>
  );
}
