import Link from 'next/link';
import { ArrowRight, Lock } from 'lucide-react';
import QuickStart from './QuickStart';

export const FAQ: [string, string][] = [
  ['Is it safe to submit a target?', 'Yes. Until you verify ownership we only use public sources: certificate transparency logs and public DNS. Nothing is sent to your servers.'],
  ['How is this different from a vulnerability scanner?', 'A scanner lists possible issues. RedZaap runs a swarm of AI agents that exploit them in a controlled way and chain them the way a real attacker would. Every finding is reproduced by a separate verifier agent and signed off by an engineer, so you only get what’s proven.'],
  ['What is the agent swarm?', 'Instead of one tester working through a checklist, each engagement runs many specialised AI agents against your asset in parallel: recon agents map it, exploit agents probe it, chain agents link weaknesses into attack paths and verifier agents re-check every result. It covers far more ground than a human team can in the same time.'],
  ['What do you need from us?', 'A target, a work email, proof that you own the target and a short scoping call. For authenticated testing we also ask for test accounts.'],
  ['How long does a full pentest take?', 'Discovery takes minutes. The full pentest depends on what’s in scope, so we agree a delivery date with you on the scoping call. The retest runs as soon as you ship fixes.'],
  ['Will the report work for SOC 2 or ISO 27001?', 'Yes. You get an executive summary, technical findings with evidence, retest results and a signed attestation letter.'],
  ['Who sees our data?', 'Only the agents and engineers on your engagement. Evidence is encrypted, kept for the period agreed in scoping and deleted on request.'],
];

export function Faq() {
  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className="section-head row reveal">
        <h2 id="faq-title" className="h2">
          Good <span className="grad-red">questions.</span>
        </h2>
        <Link className="text-link" href="/contact">Ask an engineer <ArrowRight aria-hidden="true" /></Link>
      </div>
      <div className="faq-grid reveal">
        {FAQ.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function Closing({ children, text }: { children?: React.ReactNode; text?: string }) {
  return (
    <div className="wrap">
      <section className="closing reveal" aria-labelledby="closing-title">
        <div className="closing-copy">
          <h2 id="closing-title" className="h2">
            {children ?? (
              <>
                Three steps. <span className="grad-red">Then we break in.</span>
              </>
            )}
          </h2>
          <p>{text ?? 'Get a free, passive attack surface report in minutes. Nothing touches your servers.'}</p>
        </div>
        <div>
          <QuickStart />
          <p className="quick-hint"><Lock aria-hidden="true" /> Passive discovery only until you verify ownership.</p>
        </div>
      </section>
    </div>
  );
}
