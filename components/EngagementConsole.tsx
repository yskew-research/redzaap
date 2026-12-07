import { CheckCircle2, Lock } from 'lucide-react';

/**
 * Illustrative product view of a live engagement. Pure markup + CSS
 * animation (no client JS); motion is disabled by prefers-reduced-motion.
 */

const LOG: [string, string, string][] = [
  ['00:00:04', 'recon', 'mapped 214 endpoints across 3 hosts'],
  ['00:00:09', 'recon', 'found GraphQL introspection on /v2/graphql'],
  ['00:00:17', 'exploit', 'IDOR probe on GET /v2/invoices/{id}'],
  ['00:00:21', 'exploit', 'tenant B session read tenant A invoice'],
  ['00:00:26', 'chain', 'invoice leaks reset token → admin takeover'],
  ['00:00:34', 'verify', 'reproduced 3/3 from clean state'],
  ['00:00:41', 'verify', 'SSRF not reproducible → discarded'],
];

const FINDINGS = [
  { sev: 'critical', label: 'Critical', title: 'Cross-tenant invoice access → account takeover', path: 'GET /v2/invoices/{id}', hot: true },
  { sev: 'high', label: 'High', title: 'Dangling CNAME allows subdomain takeover', path: 'old.example.com', hot: false },
  { sev: 'medium', label: 'Medium', title: 'Staging environment publicly reachable', path: 'staging.example.com', hot: false },
  { sev: 'low', label: 'Low', title: 'No DMARC policy on primary domain', path: 'example.com', hot: false },
];

const AGENTS: [string, string, number, string][] = [
  ['Recon', 'b-blue', 100, '24'],
  ['Exploit', '', 72, '48'],
  ['Chain', 'b-amber', 54, '12'],
  ['Verify', 'b-green', 81, '16'],
];

export default function EngagementConsole() {
  return (
    <div className="console" aria-label="Illustrative view of a RedZaap engagement in progress" role="img">
      <div className="console-inner">
        <div className="console-bar">
          <div className="dots" aria-hidden="true"><i /><i /><i /></div>
          <div className="console-url"><Lock aria-hidden="true" /> app.redzaap.com/engagements/RZ-2417</div>
          <span className="live">Swarm running</span>
        </div>
        <div className="console-body">
          <div className="console-main">
            <div className="metrics">
              <div className="metric"><b>214</b><span>Endpoints mapped</span></div>
              <div className="metric"><b>1,906</b><span>Attack attempts</span></div>
              <div className="metric"><b>4</b><span>Proven findings</span></div>
            </div>
            <div className="agents">
              {AGENTS.map(([name, cls, pct, n], i) => (
                <div className="agent-row" key={name}>
                  <span>{name}</span>
                  <div className="bar"><i className={cls} style={{ width: `${pct}%`, animationDelay: `${0.2 + i * 0.15}s` }} /></div>
                  <span>{n} agents</span>
                </div>
              ))}
            </div>
            <div className="log" aria-hidden="true">
              {LOG.map(([t, k, msg], i) => (
                <div key={t} style={{ animationDelay: `${0.4 + i * 0.3}s` }}>
                  <span className="t">{t}</span>
                  <span className={`k-${k}`}>{k.padEnd(7, '\u00a0')}</span> {msg}
                </div>
              ))}
            </div>
          </div>

          <div className="console-findings">
            <p className="console-title">Verified findings <span>example data</span></p>
            {FINDINGS.map((f, i) => (
              <div className={`cf${f.hot ? ' is-hot' : ''}`} key={f.title} style={{ animationDelay: `${0.6 + i * 0.3}s` }}>
                <div className="cf-top">
                  <strong>{f.title}</strong>
                  <span className={`sev sev-${f.sev}`}>{f.label}</span>
                </div>
                <div className="cf-meta">
                  <span>{f.path}</span>
                  <span className="ok"><CheckCircle2 aria-hidden="true" /> Reproduced · signed off</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
