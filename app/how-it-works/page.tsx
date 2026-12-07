import type { Metadata } from 'next';
import Link from 'next/link';
import { Closing } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'How it works',
  description: 'How a RedZaap engagement runs: discovery, scoping, AI-driven exploitation, engineer verification, report, retest and attestation.',
};

const PHASES: { title: string; points: string[] }[] = [
  {
    title: 'Attack surface discovery',
    points: [
      'Subdomains from certificate transparency logs and public DNS',
      'Live hosts, exposed staging and admin interfaces, dangling records',
      'Email spoofing protection (SPF and DMARC)',
      'Passive only, delivered to your inbox in minutes',
    ],
  },
  {
    title: 'Verify and scope',
    points: [
      'Prove ownership with a DNS record, a file or an email approval',
      'Agree targets, exclusions and testing windows',
      'Hand over test accounts for authenticated testing',
      'A delivery date agreed with your engineer',
    ],
  },
  {
    title: 'Exploitation',
    points: [
      'A swarm of specialised agents works the asset in parallel',
      'Recon, exploit and chain agents probe authentication, access control, injection and logic',
      'Weaknesses are chained the way a real attacker would',
      'Non-destructive by default, rate-limited, inside your windows',
      'Engineers explore the business logic agents can’t reason about alone',
    ],
  },
  {
    title: 'Verification and report',
    points: [
      'Every finding comes with proof: the exact request, response and attack path',
      'A separate verifier agent reproduces it from scratch, then an engineer signs it off',
      'Request, response, attack path and fix for each one',
      'Executive summary for leadership and auditors',
      'Delivered on the agreed date',
    ],
  },
  {
    title: 'Retest and attestation',
    points: [
      'Tell us when fixes ship; we re-run every exploit',
      'Closed findings marked in an updated report',
      'Signed attestation letter for SOC 2, ISO 27001 or customers',
      'Included with every engagement',
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <div className="wrap">
        <section className="page-hero" aria-labelledby="how-title">
          <span className="tag">How it works</span>
          <h1 id="how-title" className="display">
            You send one target. <span className="red">We run the whole pentest.</span>
          </h1>
          <p className="lede">
            RedZaap is a service, not a tool to learn. A swarm of AI agents brings breadth and speed no human team can
            match; our security engineers bring judgment, test business logic and sign off every finding.
          </p>
          <p><Link className="btn btn-primary" href="/#start">Submit a target</Link></p>
        </section>

        <section className="section" aria-labelledby="phases-title">
          <h2 id="phases-title" className="h2 mb-32">
            Five phases, <span className="red">one engagement.</span>
          </h2>
          <ol className="phases plain-list">
            {PHASES.map((p, i) => (
              <li className="phase" key={p.title}>
                <span className="phase-num" aria-hidden="true">{i + 1}</span>
                <h3>{p.title}</h3>
                <ul>{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
              </li>
            ))}
          </ol>
        </section>

        <section className="section" aria-labelledby="split-title">
          <h2 id="split-title" className="h2 mb-32">
            Who does <span className="red">what.</span>
          </h2>
          <div className="grid grid-2">
            <div className="card stack">
              <span className="kicker">The agent swarm</span>
              <h3 className="h3">Scale no human team can match</h3>
              <p className="muted">Many specialised agents work your asset at once: mapping it, probing every endpoint, chaining weaknesses and re-running exploits on demand. Verifier agents then try to reproduce each finding independently.</p>
            </div>
            <div className="card-ink stack">
              <span className="kicker">Security engineers</span>
              <h3 className="h3">Judgment and accountability</h3>
              <p>Scope the engagement, chase business-logic flaws, remove anything that isn’t real and sign every finding before it reaches you.</p>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="need-title">
          <h2 id="need-title" className="h2 mb-32">
            What we need <span className="red">from you.</span>
          </h2>
          <div className="grid grid-4">
            <div className="card stack"><h3 className="h3">A target</h3><p className="muted">A web app URL, an API base URL or a root domain.</p></div>
            <div className="card stack"><h3 className="h3">Proof of ownership</h3><p className="muted">A DNS TXT record, a file on the site or an email approval from the domain.</p></div>
            <div className="card stack"><h3 className="h3">A short call</h3><p className="muted">Fifteen minutes to agree scope, exclusions and windows.</p></div>
            <div className="card stack"><h3 className="h3">Test accounts</h3><p className="muted">Optional, for testing what’s behind the login.</p></div>
          </div>
        </section>
      </div>
      <Closing>
        Ready when <span className="red">you are.</span>
      </Closing>
    </>
  );
}
