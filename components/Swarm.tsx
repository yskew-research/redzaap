/**
 * The agent swarm: many specialised agents working one asset in parallel.
 * Pure SVG + CSS (no client JS). Motion is a slow dash along the links and
 * is switched off by prefers-reduced-motion in globals.css.
 */

const ROLES = [
  { key: 'recon', name: 'Recon agents', text: 'Map every host, endpoint, parameter and login flow on the asset.', angle: -135 },
  { key: 'exploit', name: 'Exploit agents', text: 'Probe authentication, access control, injection and logic, all at once.', angle: -45 },
  { key: 'chain', name: 'Chain agents', text: 'Combine small weaknesses into the attack paths a real adversary would use.', angle: 135 },
  { key: 'verify', name: 'Verifier agents', text: 'Rebuild every finding from scratch. If they can’t reproduce it, it doesn’t count.', angle: 45 },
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

export default function Swarm() {
  const clusters = ROLES.map((r) => ({ ...r, ...cluster(r.angle) }));

  return (
    <section className="section split swarm" aria-labelledby="swarm-title">
      <div className="stack-l">
        <h2 id="swarm-title" className="h2">
          An army of agents. <span className="red">On every asset.</span>
        </h2>
        <p className="lede">
          RedZaap doesn’t send one tester with one checklist. Every engagement launches a swarm of specialised AI agents
          against your asset at the same time. They map, probe, chain and re-check in parallel, covering far more ground
          than a human team can in the same time.
        </p>
        <ul className="swarm-roles plain-list">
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
        <p className="muted">Our security engineers direct the swarm, test the business logic and sign off what it proves.</p>
      </div>

      <div className="card-ink swarm-figure">
        <svg viewBox="0 0 520 420" role="img" aria-label="Four groups of AI agents surrounding one asset and testing it in parallel">
          {clusters.map((c) =>
            c.nodes.map((n, i) => (
              <line
                key={`${c.key}-l${i}`}
                className={`swarm-link${i % 3 === 0 ? ' is-live' : ''}`}
                x1={n.x}
                y1={n.y}
                x2={CX}
                y2={CY}
              />
            )),
          )}
          {clusters.map((c) =>
            c.nodes.map((n, i) => (
              <circle key={`${c.key}-n${i}`} className={`swarm-node swarm-node-${c.key}`} cx={n.x} cy={n.y} r={n.r} />
            )),
          )}
          <rect x={CX - 70} y={CY - 30} width="140" height="60" rx="14" className="swarm-asset" />
          <text x={CX} y={CY - 4} textAnchor="middle" className="swarm-asset-label">Your asset</text>
          <text x={CX} y={CY + 16} textAnchor="middle" className="swarm-asset-sub">app.yourcompany.com</text>
          {clusters.map((c) => (
            <text
              key={`${c.key}-t`}
              x={c.hubX}
              y={c.hubY + (c.angle < 0 ? -58 : 70)}
              textAnchor="middle"
              className="swarm-cluster-label"
            >
              {c.name.replace(' agents', '')}
            </text>
          ))}
        </svg>
        <p className="swarm-caption">One asset, many agents, all at once.</p>
      </div>
    </section>
  );
}
