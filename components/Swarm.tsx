/**
 * The agent swarm: many specialised agents working one asset in parallel.
 * Rendered inside the home page showcase.
 * Pure SVG + CSS (no client JS). Motion is a slow dash along the links and
 * is switched off by prefers-reduced-motion in globals.css.
 */

const ROLES = [
  { key: 'recon', name: 'Recon', text: 'Map every host, endpoint and login flow.', angle: -135 },
  { key: 'exploit', name: 'Exploit', text: 'Probe auth, access control, injection and logic.', angle: -45 },
  { key: 'chain', name: 'Chain', text: 'Link small weaknesses into real attack paths.', angle: 135 },
  { key: 'verify', name: 'Verify', text: 'Rebuild every finding from scratch, or drop it.', angle: 45 },
] as const;

const CX = 260;
const CY = 210;

function cluster(angleDeg: number) {
  const a = (angleDeg * Math.PI) / 180;
  const hubX = CX + Math.cos(a) * 150;
  const hubY = CY + Math.sin(a) * 130;
  const nodes = Array.from({ length: 9 }, (_, i) => {
    const t = (i / 9) * Math.PI * 2 + angleDeg;
    const r = 20 + (i % 3) * 13;
    return { x: hubX + Math.cos(t) * r, y: hubY + Math.sin(t) * r * 0.8, r: i % 4 === 0 ? 5 : 3.5 };
  });
  return { hubX, hubY, nodes };
}

/** The swarm diagram with a compact role legend. */
export default function SwarmFigure() {
  const clusters = ROLES.map((r) => ({ ...r, ...cluster(r.angle) }));

  return (
    <div className="swarm-figure">
      <svg viewBox="40 30 440 360" role="img" aria-label="Four groups of AI agents surrounding one asset and testing it in parallel">
        <defs>
          <radialGradient id="swarm-glow">
            <stop offset="0" stopColor="#FF3B2F" stopOpacity="0.35" />
            <stop offset="1" stopColor="#FF3B2F" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={CX} cy={CY} r="175" className="swarm-ring" />
        <circle cx={CX} cy={CY} r="110" className="swarm-ring" />
        <circle cx={CX} cy={CY} r="100" fill="url(#swarm-glow)" />
        {clusters.map((c) =>
          c.nodes.map((n, i) => (
            <line
              key={`${c.key}-l${i}`}
              className={`swarm-link l-${c.key}${i % 3 === 0 ? ' is-live' : ''}`}
              x1={n.x}
              y1={n.y}
              x2={CX}
              y2={CY}
            />
          )),
        )}
        {clusters.map((c) =>
          c.nodes.map((n, i) => (
            <circle
              key={`${c.key}-n${i}`}
              className={`swarm-node swarm-node-${c.key}`}
              cx={n.x}
              cy={n.y}
              r={n.r}
              style={{ animationDelay: `${(i * 0.37) % 3}s` }}
            />
          )),
        )}
        <rect x={CX - 74} y={CY - 32} width="148" height="64" rx="14" className="swarm-asset" />
        <text x={CX} y={CY - 4} textAnchor="middle" className="swarm-asset-label">Your asset</text>
        <text x={CX} y={CY + 16} textAnchor="middle" className="swarm-asset-sub">app.yourcompany.com</text>
      </svg>
      <ul className="swarm-legend plain-list">
        {ROLES.map((r) => (
          <li key={r.key}>
            <span className={`swarm-dot swarm-dot-${r.key}`} aria-hidden="true" />
            <div>
              <strong>{r.name}</strong>
              <p>{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
