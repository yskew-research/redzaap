import Link from 'next/link';
import TargetWizard from '@/components/TargetWizard';
import Story from '@/components/Story';
import Evidence from '@/components/Evidence';
import QuickStart from '@/components/QuickStart';
import { FAQ } from '@/components/Sections';

const COMPARE: [string, string, string, string][] = [
  ['First result', 'Minutes', 'Weeks', 'Minutes'],
  ['Access control & logic flaws', 'Rarely', 'Yes', 'Yes'],
  ['Every finding exploited', 'No', 'Varies', 'Yes, with request and response'],
  ['False positives', 'Many', 'Few', 'Discarded before you see them'],
  ['Coverage', 'Broad, shallow', 'Deep, limited by hours', 'Broad and deep, in parallel'],
  ['Human sign-off', 'No', 'Yes', 'Every finding'],
  ['Retest', 'Re-scan', 'Often extra', 'Included, with attestation'],
];

const COVERAGE: [string, string, string][] = [
  ['Web apps', 'Authentication, access control, IDOR, injection, sessions and business logic.', 'login · roles · flows'],
  ['APIs', 'REST and GraphQL, tenant isolation, JWT and OAuth abuse, mass assignment.', 'rest · graphql · tokens'],
  ['Attack surface', 'Subdomains, dangling records, exposed admin and staging, SPF and DMARC.', 'dns · ct logs · hosts'],
  ['Cloud', 'Public storage, metadata and SSRF paths, IAM exposure from the internet inward.', 'storage · iam · ssrf'],
];

const RULES: [string, string][] = [
  ['Authorized only', 'Ownership verified and scope signed before any active test.'],
  ['Non-destructive', 'We stop at proof, rate-limited, inside your windows.'],
  ['Humans accountable', 'A named engineer signs every finding.'],
  ['Stop means stop', 'Say the word and testing halts. No questions.'],
];

export default function HomePage() {
  return (
    <>
      <Story>
        <div className="chapter chapter-hero" data-mode="idle">
          <p className="kicker-line"><span>AI penetration testing</span><span>Delivered as a service</span></p>
          <h1 className="mega">
            A real pentest. <em>Without the six&#8209;week wait.</em>
          </h1>
          <p className="lede">
            A swarm of AI agents attacks your app, API or domain in parallel. Engineers verify every finding.
            The reports land in your inbox, retest included.
          </p>
          <div id="start" className="start">
            <TargetWizard />
          </div>
          <p className="scroll-cue" aria-hidden="true">Scroll to watch the swarm work ↓</p>
        </div>

        <article className="chapter" data-mode="recon">
          <p className="ch-num"><b>01</b> / 05 — Map</p>
          <h2 className="ch-title">First, we see what an attacker sees.</h2>
          <p>
            Recon agents map every subdomain, host and endpoint from certificate transparency logs and public DNS.
            Passive only, nothing touches your servers, and the attack surface report is in your inbox within minutes.
          </p>
          <ul className="ch-facts">
            <li><span>Time</span>Minutes</li>
            <li><span>Cost</span>Free</li>
            <li><span>Touches your servers</span>No</li>
          </ul>
        </article>

        <article className="chapter" data-mode="exploit">
          <p className="ch-num"><b>02</b> / 05 — Attack</p>
          <h2 className="ch-title">Then a swarm attacks. All at once.</h2>
          <p>
            After you verify ownership and agree scope on a 15-minute call, exploit agents probe authentication,
            access control, injection and logic across every endpoint in parallel. Not one tester with one checklist.
          </p>
          <ul className="ch-roles">
            <li><i className="r0" /><b>Recon</b> keeps mapping hosts, endpoints and flows</li>
            <li><i className="r1" /><b>Exploit</b> proves issues safely, capturing request and response</li>
          </ul>
        </article>

        <article className="chapter" data-mode="chain">
          <p className="ch-num"><b>03</b> / 05 — Chain</p>
          <h2 className="ch-title">Small flaws become real attack paths.</h2>
          <p>
            Chain agents link weaknesses the way an adversary would: a cross-tenant read leaks a reset token, the token
            becomes an admin session. You see the path, not a list of unrelated mediums.
          </p>
          <ul className="ch-roles">
            <li><i className="r2" /><b>Chain</b> combines findings into end-to-end attack paths</li>
          </ul>
        </article>

        <article className="chapter" data-mode="verify">
          <p className="ch-num"><b>04</b> / 05 — Verify</p>
          <h2 className="ch-title">If it can’t be reproduced, it doesn’t exist.</h2>
          <p>
            A separate verifier agent rebuilds every finding from a clean state, without the first agent’s notes.
            Then a security engineer reviews the evidence and signs it. Everything else is thrown out.
          </p>
          <ol className="ch-checks">
            <li><b>Exploited</b> by an agent</li>
            <li><b>Reproduced</b> by a verifier</li>
            <li><b>Signed off</b> by an engineer</li>
          </ol>
        </article>

        <article className="chapter" data-mode="report">
          <p className="ch-num"><b>05</b> / 05 — Deliver</p>
          <h2 className="ch-title">Proof in your inbox. Then we retest.</h2>
          <p>
            An executive summary for leadership, attack paths and fix guidance for engineers. Ship your fixes and we
            re-run every exploit, then sign the attestation letter for SOC 2, ISO 27001 or your customers.
          </p>
          <p className="ch-links">
            <Link href="/sample-report">Read the sample report →</Link>
            <Link href="/how-it-works">The full methodology →</Link>
          </p>
        </article>
      </Story>

      <section className="block" aria-labelledby="ev-title">
        <div className="wrap block-grid">
          <header className="block-head">
            <p className="label">Evidence</p>
            <h2 id="ev-title" className="h-xl">No maybes.<br /><em>Just proof.</em></h2>
            <p className="muted">
              Scanners hand you possible issues. A RedZaap finding is something we broke, with the exact request and
              response, the path it opened and the fix. Annotated by the engineer who signed it.
            </p>
          </header>
          <Evidence />
        </div>
      </section>

      <section className="block" aria-labelledby="cmp-title">
        <div className="wrap">
          <header className="block-head row">
            <div>
              <p className="label">Comparison</p>
              <h2 id="cmp-title" className="h-xl">Pentest rigor. <em>Scanner speed.</em></h2>
            </div>
          </header>
          <div className="spec" role="table" aria-label="Scanner, pentest firm and RedZaap compared">
            <div className="spec-row spec-headrow" role="row">
              <span role="columnheader"><span className="visually-hidden">Aspect</span></span>
              <span role="columnheader">Scanner</span>
              <span role="columnheader">Pentest firm</span>
              <span role="columnheader" className="us">RedZaap</span>
            </div>
            {COMPARE.map(([k, a, b, c]) => (
              <div className="spec-row" role="row" key={k}>
                <span role="rowheader">{k}</span>
                <span role="cell">{a}</span>
                <span role="cell">{b}</span>
                <span role="cell" className="us">{c}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="block" aria-labelledby="cov-title">
        <div className="wrap">
          <header className="block-head row">
            <div>
              <p className="label">Coverage</p>
              <h2 id="cov-title" className="h-xl">What we break into.</h2>
            </div>
            <Link className="btn btn-ghost" href="/rules-of-engagement">[ Rules of engagement ]</Link>
          </header>
          <ol className="index">
            {COVERAGE.map(([name, text, tags], i) => (
              <li key={name}>
                <span className="index-n">0{i + 1}</span>
                <h3>{name}</h3>
                <p>{text}</p>
                <span className="index-tags">{tags}</span>
              </li>
            ))}
          </ol>
          <ul className="terms">
            {RULES.map(([t, d], i) => (
              <li key={t}><span>R{i + 1}</span><b>{t}.</b> {d}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="block" id="faq" aria-labelledby="faq-title">
        <div className="wrap block-grid">
          <header className="block-head">
            <p className="label">FAQ</p>
            <h2 id="faq-title" className="h-xl">Good questions.</h2>
            <p className="muted">Anything else? <Link className="u" href="/contact">Ask an engineer</Link>, not a sales rep.</p>
          </header>
          <div className="faq">
            {FAQ.map(([q, a], i) => (
              <details key={q}>
                <summary><span>{String(i + 1).padStart(2, '0')}</span>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="cta" aria-labelledby="cta-title">
        <div className="wrap cta-grid">
          <h2 id="cta-title" className="cta-title">Send us<br />a target.</h2>
          <div className="cta-side">
            <p>Free, passive attack surface report in minutes. Nothing active runs until you verify ownership.</p>
            <QuickStart />
          </div>
        </div>
      </section>
    </>
  );
}
