import type { Metadata } from 'next';
import Link from 'next/link';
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
        <section className="page-hero" aria-labelledby="roe-title">
          <span className="tag">Rules of engagement</span>
          <h1 id="roe-title" className="display">
            We only break in <span className="red">where you say we can.</span>
          </h1>
          <p className="lede">Offensive testing needs clear rules. These are ours, and they apply to every engagement.</p>
        </section>

        <section className="section" aria-label="The rules">
          <ol className="grid grid-2 plain-list">
            {RULES.map(([title, body], i) => (
              <li className="card stack" key={title}>
                <h2 className="h3">{i + 1}. {title}</h2>
                <p className="muted">{body}</p>
              </li>
            ))}
            <li className="card-ink stack">
              <h2 className="h3">8. Stop means stop</h2>
              <p>Tell your engineer, or email security@redzaap.com, and testing stops. No questions asked.</p>
            </li>
          </ol>
        </section>

        <section className="section split" aria-labelledby="verify-title">
          <div className="stack-l">
            <h2 id="verify-title" className="h2">
              How ownership <span className="red">is verified.</span>
            </h2>
            <p className="lede">After you submit a target, your discovery report includes a private verification link. Pick whichever method suits your team.</p>
            <p><Link className="btn btn-outline" href="/#start">Submit a target</Link></p>
          </div>
          <div className="card offset stack">
            <div className="kv"><code>DNS</code><span>Add a TXT record to the domain</span></div>
            <div className="kv"><code>FILE</code><span>Publish a text file at /.well-known/redzaap-verify.txt</span></div>
            <div className="kv"><code>EMAIL</code><span>Approve from admin@, security@, hostmaster@, webmaster@ or postmaster@</span></div>
          </div>
        </section>
      </div>
      <Closing>
        Questions about scope? <span className="red">Talk to an engineer.</span>
      </Closing>
    </>
  );
}
