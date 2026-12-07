import Link from 'next/link';
import TargetWizard from '@/components/TargetWizard';
import FindingTabs from '@/components/FindingTabs';
import Swarm from '@/components/Swarm';
import { Faq, Closing } from '@/components/Sections';

export default function HomePage() {
  return (
    <>
      <div className="wrap">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-copy">
            <span className="tag">AI-powered pentesting, delivered as a service</span>
            <h1 id="hero-title" className="display">
              A real pentest, <span className="red">without the six-week wait.</span>
            </h1>
            <p className="lede">
              Three steps and you’re in. A swarm of AI agents tests your asset in parallel, our security engineers
              verify every finding, and the reports come to your inbox.
            </p>
            <div className="chips">
              <span className="chip">Agent swarm testing</span>
              <span className="chip">Every finding proven</span>
              <span className="chip">Discovery report in minutes</span>
              <span className="chip">Retest included</span>
            </div>
          </div>
          <div className="hero-side" id="start">
            <TargetWizard />
          </div>
        </section>

        <section className="section" aria-labelledby="after-title">
          <div className="section-head">
            <h2 id="after-title" className="h2">
              What happens after you hit <span className="red">submit.</span>
            </h2>
            <p>We run the whole engagement for you, and you hear from us at every step.</p>
          </div>
          <ol className="grid grid-5 plain-list">
            <li className="card step-card">
              <span className="when when-red">Now</span>
              <h3>You submit a target</h3>
              <p>A URL, API or domain and where to send the report.</p>
              <span className="who">You, in a minute</span>
            </li>
            <li className="card step-card">
              <span className="when">Minutes later</span>
              <h3>Attack surface report lands</h3>
              <p>Subdomains, live hosts and first weak spots, by email.</p>
              <span className="who">RedZaap agents</span>
            </li>
            <li className="card step-card">
              <span className="when">When you’re ready</span>
              <h3>Verify and scope</h3>
              <p>Confirm ownership, scope and testing windows on a short call.</p>
              <span className="who">You and an engineer</span>
            </li>
            <li className="card step-card">
              <span className="when">After scoping</span>
              <h3>Full pentest report</h3>
              <p>The agent swarm attacks end to end; every finding is proven and verified.</p>
              <span className="who">Agents and engineers</span>
            </li>
            <li className="card-ink step-card">
              <span className="when">After fixes</span>
              <h3>Retest and attestation</h3>
              <p>We re-run every exploit and sign the letter for your auditors.</p>
              <span className="who">Included</span>
            </li>
          </ol>
        </section>

        <Swarm />

        <section className="section" aria-labelledby="inbox-title">
          <h2 id="inbox-title" className="h2 mb-32">
            Two reports. <span className="red">Both in your inbox.</span>
          </h2>
          <div className="grid grid-2">
            <article className="card report">
              <div className="report-head">
                <span className="kicker">Free, in minutes</span>
                <h3 className="h3">Attack surface report</h3>
                <p className="muted">What an attacker sees from the outside: subdomains, live hosts and the first weak spots, found without touching your servers.</p>
              </div>
              <div className="report-body">
                <div className="row"><span>staging.example.com is publicly reachable</span><span className="sev sev-medium">Medium</span></div>
                <div className="row"><span>old.example.com points at a deleted cloud resource</span><span className="sev sev-high">High</span></div>
                <div className="row"><span>No DMARC policy on example.com</span><span className="sev sev-medium">Medium</span></div>
                <span className="mono small muted">Example data</span>
              </div>
            </article>
            <article className="card-ink report">
              <div className="report-head">
                <span className="kicker">Full engagement</span>
                <h3 className="h3">Penetration test report</h3>
                <p>Proven findings with evidence and fixes, an executive summary, then retest results and an attestation letter.</p>
              </div>
              <div className="report-body">
                <span>Executive summary</span><span>Attack paths</span><span>Request and response proof</span>
                <span>Fix guidance</span><span>Free retest</span><span>Attestation letter</span>
              </div>
            </article>
          </div>
          <p className="mt-20"><Link className="btn btn-outline" href="/sample-report">See a sample report</Link></p>
        </section>

        <section className="section split" aria-labelledby="proof-title">
          <div className="stack-l">
            <h2 id="proof-title" className="h2">
              No maybes. <span className="red">Just proof.</span>
            </h2>
            <p className="lede">
              Scanners hand you long lists of possible issues. Every RedZaap finding comes with proof and has been
              verified before you ever see it. If it can’t be reproduced, it doesn’t reach your report.
            </p>
            <ol className="proof-steps plain-list" aria-label="How every finding is verified">
              <li><span className="proof-num">1</span><div><strong>Exploited</strong><p>An agent proves the issue safely, capturing the exact request and response.</p></div></li>
              <li><span className="proof-num">2</span><div><strong>Reproduced</strong><p>A separate verifier agent rebuilds it from scratch, without the first agent’s notes.</p></div></li>
              <li><span className="proof-num">3</span><div><strong>Signed off</strong><p>A security engineer reviews the evidence and signs the finding.</p></div></li>
            </ol>
          </div>
          <FindingTabs />
        </section>

        <section className="section" aria-labelledby="compare-title">
          <h2 id="compare-title" className="h2 mb-32">
            Same rigor as a manual pentest. <span className="red">None of the waiting.</span>
          </h2>
          <div className="table-wrap">
            <table className="compare">
              <thead>
                <tr>
                  <th scope="col"><span className="visually-hidden">Aspect</span></th>
                  <th scope="col">Traditional pentest</th>
                  <th scope="col">RedZaap</th>
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">Getting started</th><td>Calls, NDAs and a booking weeks out</td><td>Submit a target today</td></tr>
                <tr><th scope="row">First results</th><td>At the end of the engagement</td><td>Attack surface report in minutes</td></tr>
                <tr><th scope="row">Scale</th><td>One or two testers, one path at a time</td><td>A swarm of agents testing in parallel</td></tr>
                <tr><th scope="row">Coverage</th><td>Limited by the tester’s hours</td><td>Every host, endpoint and parameter in scope</td></tr>
                <tr><th scope="row">Proof</th><td>Varies by tester</td><td>Every finding exploited, reproduced and signed off</td></tr>
                <tr><th scope="row">Retest</th><td>Often a separate engagement</td><td>Included</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="section" aria-labelledby="coverage-title">
          <h2 id="coverage-title" className="h2 mb-32">What we test.</h2>
          <div className="grid grid-4">
            <div className="card-ink cover"><h3>Web apps</h3><p>Authentication, access control, injection and business logic.</p></div>
            <div className="card cover"><h3>APIs</h3><p className="muted">REST and GraphQL, tenant isolation and token abuse.</p></div>
            <div className="card cover"><h3>Attack surface</h3><p className="muted">Domains, subdomains, exposed services and forgotten hosts.</p></div>
            <div className="card-red cover"><h3>Cloud</h3><p>Misconfigurations and paths from the internet inward.</p></div>
          </div>
        </section>

        <section className="section" aria-label="Rules of engagement">
          <div className="rules">
            <div><h3>Authorized targets only</h3><p>Ownership verified and scope signed before any active test.</p></div>
            <div><h3>Non-destructive</h3><p>We stop at proof, inside testing windows you choose.</p></div>
            <div><h3>Human sign-off</h3><p>Engineers review every finding before you see it.</p></div>
            <div><h3>Your data stays yours</h3><p>Evidence encrypted and deleted on request. <Link className="red" href="/rules-of-engagement">Read the rules</Link></p></div>
          </div>
        </section>

        <Faq />
      </div>
      <Closing />
    </>
  );
}
