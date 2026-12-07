import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bot, Check, FileSearch, FileText, KeyRound, Phone, Radar, RotateCcw, ShieldCheck, Swords, UserCheck, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Closing } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'How it works',
  description: 'How a RedZaap engagement runs: discovery, scoping, AI-driven exploitation, engineer verification, report, retest and attestation.',
};

const PHASES: { title: string; sub: string; when: string; icon: LucideIcon; points: string[] }[] = [
  {
    title: 'Attack surface discovery',
    sub: 'What an attacker sees from the outside, mapped before anyone touches your servers.',
    when: 'Minutes',
    icon: Radar,
    points: [
      'Subdomains from certificate transparency logs and public DNS',
      'Live hosts, exposed staging and admin interfaces, dangling records',
      'Email spoofing protection (SPF and DMARC)',
      'Passive only, delivered to your inbox in minutes',
    ],
  },
  {
    title: 'Verify and scope',
    sub: 'Prove you own the target, then agree exactly what gets tested and when.',
    when: 'Day 1',
    icon: KeyRound,
    points: [
      'Prove ownership with a DNS record, a file or an email approval',
      'Agree targets, exclusions and testing windows',
      'Hand over test accounts for authenticated testing',
      'A delivery date agreed with your engineer',
    ],
  },
  {
    title: 'Exploitation',
    sub: 'The agent swarm attacks in parallel while engineers chase the business logic.',
    when: 'Agreed window',
    icon: Swords,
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
    sub: 'Only what is exploited, reproduced and signed off makes it into the report.',
    when: 'Agreed date',
    icon: FileSearch,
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
    sub: 'Ship your fixes and we prove they work, then sign the letter.',
    when: 'After fixes',
    icon: RotateCcw,
    points: [
      'Tell us when fixes ship; we re-run every exploit',
      'Closed findings marked in an updated report',
      'Signed attestation letter for SOC 2, ISO 27001 or customers',
      'Included with every engagement',
    ],
  },
];

const NEEDS: [LucideIcon, string, string][] = [
  [FileText, 'A target', 'A web app URL, an API base URL or a root domain.'],
  [ShieldCheck, 'Proof of ownership', 'A DNS TXT record, a file on the site or an email approval from the domain.'],
  [Phone, 'A short call', 'Fifteen minutes to agree scope, exclusions and windows.'],
  [Users, 'Test accounts', 'Optional, for testing what’s behind the login.'],
];

export default function HowItWorksPage() {
  return (
    <>
      <div className="wrap">
        <section className="page-hero" aria-labelledby="how-title">
          <span className="eyebrow">How it works</span>
          <h1 id="how-title" className="display">
            <span className="grad">You send one target.</span> <span className="grad-red">We run the whole pentest.</span>
          </h1>
          <p className="lede">
            A service, not a tool to learn. AI agents bring breadth and speed no human team can match; our engineers bring
            judgment, test business logic and sign off every finding.
          </p>
          <div className="btn-row">
            <Link className="btn btn-primary" href="/#start">Submit a target <ArrowRight className="arrow" aria-hidden="true" /></Link>
            <Link className="btn btn-outline" href="/sample-report">See a sample report</Link>
          </div>
        </section>

        <section className="section" aria-labelledby="phases-title">
          <div className="section-head row reveal">
            <h2 id="phases-title" className="h2">
              Five phases, <span className="grad-red">one engagement.</span>
            </h2>
            <p className="muted">Each phase hands off to the next. You hear from us at every step.</p>
          </div>
          <ol className="phase-grid plain-list reveal">
            {PHASES.map((p, i) => (
              <li className={`phase-card ${i === 2 ? 'card-ink' : 'card'}`} key={p.title}>
                <div className="phase-top">
                  <span className={`icon-badge${i === 2 ? ' is-red' : ''}`}><p.icon aria-hidden="true" /></span>
                  <span>0{i + 1} · {p.when}</span>
                </div>
                <h3>{p.title}</h3>
                <p className="small muted">{p.sub}</p>
                <ul>{p.points.slice(0, 3).map((pt) => <li key={pt}><Check aria-hidden="true" />{pt}</li>)}</ul>
              </li>
            ))}
          </ol>
        </section>

        <section className="section split even top" aria-label="Roles and requirements">
          <div className="stack-l reveal">
            <h2 className="h2">
              Who does <span className="grad-red">what.</span>
            </h2>
            <div className="mini-grid" style={{ gridTemplateColumns: '1fr' }}>
              <div className="card mini">
                <span className="icon-badge"><Bot aria-hidden="true" /></span>
                <div>
                  <h3>The agent swarm</h3>
                  <p>Maps your asset, probes every endpoint, chains weaknesses and re-runs exploits on demand. Verifier agents reproduce each finding independently.</p>
                </div>
              </div>
              <div className="card-ink mini">
                <span className="icon-badge is-red"><UserCheck aria-hidden="true" /></span>
                <div>
                  <h3>Security engineers</h3>
                  <p>Scope the engagement, chase business-logic flaws, remove anything that isn’t real and sign every finding.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="stack-l reveal">
            <h2 className="h2">
              What we need <span className="grad-red">from you.</span>
            </h2>
            <div className="mini-grid">
              {NEEDS.map(([Icon, title, body]) => (
                <div className="card mini" key={title}>
                  <span className="icon-badge"><Icon aria-hidden="true" /></span>
                  <div>
                    <h3>{title}</h3>
                    <p>{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
      <Closing>
        Ready when <span className="grad-red">you are.</span>
      </Closing>
    </>
  );
}
