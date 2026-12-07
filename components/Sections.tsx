import QuickStart from './QuickStart';
import { site } from '@/lib/config';

export const FAQ: [string, string][] = [
  ['Is it safe to submit a target?', 'Yes. Until you verify ownership we only use public sources: certificate transparency logs and public DNS. Nothing is sent to your servers.'],
  ['How is this different from a vulnerability scanner?', 'A scanner lists possible issues. RedZaap exploits them in a controlled way, chains them the way a real attacker would and reports only what it can prove. An engineer checks every finding before you see it.'],
  ['What do you need from us?', 'A target, a work email, proof that you own the target and a short scoping call. For authenticated testing we also ask for test accounts.'],
  ['How long does a full pentest take?', `Discovery takes ${site.eta.report}. After scoping, most single-target engagements finish in ${site.eta.pentest}, and the retest runs as soon as you ship fixes.`],
  ['Will the report work for SOC 2 or ISO 27001?', 'Yes. You get an executive summary, technical findings with evidence, retest results and a signed attestation letter.'],
  ['Who sees our data?', 'Only the agents and engineers on your engagement. Evidence is encrypted, kept for the period agreed in scoping and deleted on request.'],
];

export function Faq() {
  return (
    <section id="faq" className="section faq" aria-labelledby="faq-title">
      <h2 id="faq-title" className="h2">
        Good <span className="red">questions.</span>
      </h2>
      <div className="faq-list">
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

export function Closing({ children }: { children?: React.ReactNode }) {
  return (
    <div className="wrap">
      <section className="closing" aria-labelledby="closing-title">
        <h2 id="closing-title" className="h2">
          {children ?? (
            <>
              Three steps. <span className="red">Then we break in.</span>
            </>
          )}
        </h2>
        <QuickStart />
      </section>
    </div>
  );
}
