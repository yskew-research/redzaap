import type { Metadata } from 'next';
import FindingTabs from '@/components/FindingTabs';
import LeadForm from '@/components/LeadForm';
import { Closing } from '@/components/Sections';

export const metadata: Metadata = {
  title: 'Sample report',
  description: 'What a RedZaap penetration test report contains: executive summary, attack surface, proven findings with evidence, retest and attestation.',
};

const SUMMARY: [string, string, number, number][] = [
  ['critical', 'Critical', 1, 1],
  ['high', 'High', 3, 3],
  ['medium', 'Medium', 5, 4],
  ['low', 'Low', 4, 2],
];

export default function SampleReportPage() {
  return (
    <>
      <div className="wrap">
        <section className="page-hero" aria-labelledby="sr-title">
          <span className="tag">Sample report</span>
          <h1 id="sr-title" className="display">
            The deliverable, <span className="red">page by page.</span>
          </h1>
          <p className="lede">Here’s what lands in your inbox at the end of an engagement. All data on this page is an example.</p>
        </section>

        <section className="section" aria-label="Report sections">
          <div className="grid grid-4">
            <article className="card stack"><span className="mono small muted">Section 1</span><h3 className="h3">Executive summary</h3><p className="muted">Overall risk in plain language, what was tested and what to fix first. Written for leadership and auditors.</p></article>
            <article className="card stack"><span className="mono small muted">Section 2</span><h3 className="h3">Attack surface</h3><p className="muted">Every host, service and entry point we found, including the ones nobody remembered.</p></article>
            <article className="card-ink stack"><span className="mono small on-ink">Section 3</span><h3 className="h3">Proven findings</h3><p>Attack path, request and response, reproduction steps, impact and fix for each finding.</p></article>
            <article className="card stack"><span className="mono small muted">Section 4</span><h3 className="h3">Retest and attestation</h3><p className="muted">What closed on retest, plus a signed letter you can share with customers and auditors.</p></article>
          </div>
        </section>

        <section className="section split" aria-labelledby="sum-title">
          <div className="stack-l">
            <h2 id="sum-title" className="h2">At a glance.</h2>
            <p className="lede">The first page answers the question leadership asks: how exposed are we, and what do we do first?</p>
          </div>
          <div className="card offset stack">
            <span className="mono small muted">Example · app.example.com · [Month Year]</span>
            <h3 className="h3">Overall risk: High</h3>
            <table className="compare compact">
              <thead><tr><th scope="col">Severity</th><th scope="col">Found</th><th scope="col">Closed on retest</th></tr></thead>
              <tbody>
                {SUMMARY.map(([cls, label, found, closed]) => (
                  <tr key={cls}>
                    <th scope="row"><span className={`sev sev-${cls}`}>{label}</span></th>
                    <td>{found}</td>
                    <td>{closed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section split" aria-labelledby="finding-title">
          <div className="stack-l">
            <h2 id="finding-title" className="h2">
              One finding, <span className="red">in full.</span>
            </h2>
            <p className="lede">Each finding is something we actually exploited, not something that might be a problem. Switch tabs to see the evidence, the fix and the retest.</p>
          </div>
          <FindingTabs />
        </section>

        <section className="section" aria-labelledby="req-title">
          <div className="grid grid-2 align-start">
            <div className="stack-l">
              <h2 id="req-title" className="h2">
                Get the full <span className="red">sample PDF.</span>
              </h2>
              <p className="lede">A complete, redacted report from an example engagement, sent to your inbox.</p>
            </div>
            <LeadForm
              kind="sample-report"
              submitLabel="Email me the sample report"
              successTitle="On its way."
              successBody="The sample report is heading to your inbox. When you’re ready, submit a target and get your own."
            />
          </div>
        </section>
      </div>
      <Closing />
    </>
  );
}
