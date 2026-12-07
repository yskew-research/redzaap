import type { Metadata } from 'next';
import { BadgeCheck, FileSearch, FileText, Radar } from 'lucide-react';
import FindingTabs from '@/components/FindingTabs';
import LeadForm from '@/components/LeadForm';
import { LogoMark } from '@/components/Logo';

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
const MAX = 5;
const COLORS: Record<string, string> = { critical: '#FF3B2F', high: '#FF7043', medium: '#F5A524', low: '#5B9DFF' };

const SECTIONS = [
  { icon: FileText, title: 'Executive summary', text: 'Overall risk in plain language and what to fix first.' },
  { icon: Radar, title: 'Attack surface', text: 'Every host, service and entry point, including the forgotten ones.' },
  { icon: FileSearch, title: 'Proven findings', text: 'Attack path, request and response, impact and fix for each.' },
  { icon: BadgeCheck, title: 'Retest and attestation', text: 'What closed on retest, plus a signed letter for auditors.' },
];

function ReportCover({ className, title }: { className: string; title: string }) {
  return (
    <div className={`doc ${className}`} aria-hidden="true">
      <div className="doc-brand"><LogoMark id={`doc-${className}`} className="" /> RedZaap</div>
      <span className="doc-kicker">Penetration test report</span>
      <h4>{title}</h4>
      <div className="doc-meta">
        <span>Target</span><b>app.example.com</b>
        <span>Type</span><b>Web app · authenticated</b>
        <span>Overall risk</span><b style={{ color: '#E2261A' }}>High</b>
        <span>Findings</span><b>13 proven · 10 closed</b>
        <span>Status</span><b>Retested · attested</b>
      </div>
    </div>
  );
}

export default function SampleReportPage() {
  return (
    <div className="wrap">
      <section className="hero align-start" aria-labelledby="sr-title">
        <div className="hero-copy">
          <span className="eyebrow">Sample report</span>
          <h1 id="sr-title" className="display">
            <span className="grad">The deliverable,</span> <span className="grad-red">page by page.</span>
          </h1>
          <p className="lede">What lands in your inbox at the end of an engagement. All data on this page is an example.</p>
          <div className="mini-grid">
            {SECTIONS.map((s, i) => (
              <div className={i === 2 ? 'card-ink mini' : 'card mini'} key={s.title}>
                <span className={`icon-badge${i === 2 ? ' is-red' : ''}`}><s.icon aria-hidden="true" /></span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="doc-stack">
          <ReportCover className="back" title="Retest & attestation" />
          <ReportCover className="front" title="Example Corp. Q3 penetration test" />
        </div>
      </section>

      <section className="section split even" aria-labelledby="sum-title">
        <div className="card stack-l reveal">
          <div className="stack-s">
            <span className="mono xsmall faint">Page 1 · app.example.com</span>
            <h2 id="sum-title" className="h3">At a glance: overall risk High</h2>
            <p className="muted small">The first page answers what leadership asks: how exposed are we, and what do we fix first?</p>
          </div>
          <div className="sev-bars" role="table" aria-label="Findings by severity">
            {SUMMARY.map(([cls, label, found, closed]) => (
              <div className="sev-bar" role="row" key={cls}>
                <span role="rowheader"><span className={`sev sev-${cls}`}>{label}</span></span>
                <div className="track" role="cell" aria-label={`${found} found, ${closed} closed on retest`}>
                  <i className="found" style={{ width: `${(found / MAX) * 100}%` }} />
                  <i style={{ width: `${(closed / MAX) * 100}%`, background: COLORS[cls] }} />
                </div>
                <span className="nums" role="cell">{closed}/{found} closed</span>
              </div>
            ))}
          </div>
          <div className="legend">
            <span><i style={{ background: 'rgba(255,255,255,0.16)' }} /> Found</span>
            <span><i style={{ background: '#FF3B2F' }} /> Closed on retest</span>
          </div>
        </div>
        <div className="reveal"><FindingTabs /></div>
      </section>

      <section className="section split even align-start" aria-labelledby="req-title">
        <div className="stack-l reveal">
          <span className="eyebrow">Full sample</span>
          <h2 id="req-title" className="h2">
            Get the complete <span className="grad-red">sample PDF.</span>
          </h2>
          <p className="lede">A complete, redacted report from an example engagement, sent to your inbox. Executive summary, every finding, retest results and the attestation letter.</p>
        </div>
        <div className="reveal">
          <LeadForm
            kind="sample-report"
            submitLabel="Email me the sample report"
            successTitle="On its way."
            successBody="The sample report is heading to your inbox. When you’re ready, submit a target and get your own."
          />
        </div>
      </section>
    </div>
  );
}
