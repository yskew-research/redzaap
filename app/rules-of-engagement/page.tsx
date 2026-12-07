import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, AtSign, FileCode2, Globe2 } from 'lucide-react';
import { Closing } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'Rules of engagement',
  description: 'How RedZaap tests safely: authorization first, verified ownership, explicit scope, non-destructive testing and protected evidence.',
};

const RULES: [string, string][] = [
  ['Authorization first', 'Before ownership is verified we only use public sources: certificate transparency logs and public DNS. Nothing is sent to your servers until you verify ownership and approve the scope in writing.'],
  ['Ownership is verified', 'You prove control of each target with a DNS TXT record, a file at a well-known path or an approval from the domain’s administrative mailbox.'],
  ['Scope is explicit', 'Every engagement lists targets, exclusions, test accounts and testing windows. Anything not listed is out of scope.'],
  ['Non-destructive by default', 'We stop at proof. No data deletion, no denial of service, no persistence. Requests are rate-limited, and you can pause testing at any time.'],
  ['Humans stay accountable', 'A named engineer owns each engagement, reviews every finding and is reachable throughout testing.'],
  ['Critical issues are escalated', 'If we find something critical mid-engagement, we tell you immediately rather than waiting for the report.'],
  ['Evidence is protected', 'Evidence is encrypted in transit and at rest, limited to your engagement team and deleted at the end of the agreed retention period or on request.'],
];

export default function RulesPage() {
  return (
    <>
      <div className="wrap">
        <section className="hero align-start" aria-labelledby="roe-title">
          <div className="hero-copy">
            <span className="eyebrow">Rules of engagement</span>
            <h1 id="roe-title" className="display">
              <span className="grad">We only break in</span> <span className="grad-red">where you say we can.</span>
            </h1>
            <p className="lede">Offensive testing needs clear rules. These are ours, and they apply to every engagement, without exception.</p>
            <div className="btn-row">
              <Link className="btn btn-primary" href="/#start">Submit a target <ArrowRight className="arrow" aria-hidden="true" /></Link>
              <Link className="btn btn-outline" href="/contact">Questions about scope?</Link>
            </div>
          </div>
          <div className="card offset stack-l">
            <div className="stack-s">
              <span className="kicker">Ownership verification</span>
              <h2 className="h3">Pick whichever method suits your team</h2>
              <p className="muted small">Your discovery report includes a private verification link.</p>
            </div>
            <div className="method-list">
              <div className="method"><span className="icon-badge"><Globe2 aria-hidden="true" /></span><div><strong>DNS record</strong><p>Add a TXT record to the domain. Covers every subdomain.</p></div></div>
              <div className="method"><span className="icon-badge"><FileCode2 aria-hidden="true" /></span><div><strong>File</strong><p>Publish <code>/.well-known/redzaap-verify.txt</code></p></div></div>
              <div className="method"><span className="icon-badge"><AtSign aria-hidden="true" /></span><div><strong>Email approval</strong><p>From admin@, security@, hostmaster@, webmaster@ or postmaster@.</p></div></div>
            </div>
          </div>
        </section>

        <section className="section" aria-labelledby="rules-list-title">
          <div className="section-head row reveal">
            <h2 id="rules-list-title" className="h2">Eight rules, <span className="grad-red">every engagement.</span></h2>
          </div>
          <ol className="rule-grid plain-list reveal">
            {RULES.map(([title, body], i) => (
              <li className="card" key={title}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
            <li className="card-red">
              <span className="n" style={{ color: '#fff' }}>08</span>
              <h3>Stop means stop</h3>
              <p>Tell your engineer, or email security@redzaap.com, and testing stops. No questions asked.</p>
            </li>
          </ol>
        </section>
      </div>
      <Closing text="Talk to an engineer about targets, exclusions and testing windows, or start with a free discovery report.">
        Clear scope. <span className="grad-red">Then we start.</span>
      </Closing>
    </>
  );
}
