import { RoleIcon, RoleGlyph, type RoleKey } from './SwarmIcons';
import SwarmFeed from './SwarmFeed';

/**
 * The agent swarm: specialised agents orbiting one asset and working it in
 * parallel. Pure SVG + CSS animation; prefers-reduced-motion stops it.
 */

const ROLES: { key: RoleKey; name: string; text: string }[] = [
  { key: 'recon', name: 'Recon agents', text: 'Map every host, endpoint, parameter and login flow on the asset.' },
  { key: 'exploit', name: 'Exploit agents', text: 'Probe authentication, access control, injection and logic, all at once.' },
  { key: 'chain', name: 'Chain agents', text: 'Combine small weaknesses into the attack paths a real adversary would use.' },
  { key: 'verify', name: 'Verifier agents', text: 'Rebuild every finding from scratch. If they can’t reproduce it, it doesn’t count.' },
];

// Orbits, outermost first: role, radius, number of agents, spin seconds, direction, phase.
const ORBITS: { role: RoleKey; r: number; n: number; dur: number; dir: 1 | -1; phase: number }[] = [
  { role: 'recon', r: 206, n: 9, dur: 110, dir: 1, phase: 8 },
  { role: 'exploit', r: 164, n: 7, dur: 85, dir: -1, phase: 20 },
  { role: 'chain', r: 122, n: 5, dur: 70, dir: 1, phase: 40 },
  { role: 'verify', r: 82, n: 3, dur: 55, dir: -1, phase: 75 },
];

const W = 560;
const H = 480;
const CX = W / 2;
const CY = H / 2;

function agents(r: number, n: number, phase: number) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((phase + (360 / n) * i) * Math.PI) / 180;
    return { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r, i };
  });
}

export default function Swarm() {
  return (
    <section className="section swarm" aria-labelledby="swarm-title">
      <div className="swarm-head">
        <h2 id="swarm-title" className="h2">
          An army of agents. <span className="red">On every asset.</span>
        </h2>
        <p className="lede">
          RedZaap doesn’t send one tester with one checklist. Every engagement launches a swarm of specialised AI agents
          against your asset at the same time. They map, probe, chain and re-check in parallel, covering far more ground
          than a human team can in the same time.
        </p>
      </div>

      <div className="swarm-body">
        <ul className="swarm-roles plain-list">
          {ROLES.map((r) => (
            <li key={r.key}>
              <span className={`swarm-tile swarm-tile-${r.key}`}>
                <RoleIcon role={r.key} />
              </span>
              <div>
                <strong>{r.name}</strong>
                <p>{r.text}</p>
              </div>
            </li>
          ))}
          <li className="swarm-roles-foot">
            <span className="swarm-tile swarm-tile-human">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="8" r="3.6" />
                <path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6" />
              </svg>
            </span>
            <div>
              <strong>Security engineers</strong>
              <p>Direct the swarm, test the business logic and sign off what it proves.</p>
            </div>
          </li>
        </ul>

        <div className="swarm-stage">
          <svg className="swarm-svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="AI agents in four groups orbit a single asset and test it in parallel; findings are verified before they count">
            <defs>
              <radialGradient id="sw-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#D62C1C" stopOpacity="0.35" />
                <stop offset="60%" stopColor="#D62C1C" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#D62C1C" stopOpacity="0" />
              </radialGradient>
              <pattern id="sw-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M28 0H0V28" fill="none" stroke="#24201C" strokeWidth="1" />
              </pattern>
            </defs>

            <rect width={W} height={H} fill="url(#sw-grid)" />
            <circle cx={CX} cy={CY} r="200" fill="url(#sw-glow)" />

            {ORBITS.map((o) => (
              <ellipse key={`ring-${o.role}`} className={`sw-ring sw-ring-${o.role}`} cx={CX} cy={CY} rx={o.r} ry={o.r} />
            ))}

            {ORBITS.map((o) => (
              <g
                key={`orbit-${o.role}`}
                className="sw-orbit"
                style={{ animationDuration: `${o.dur}s`, animationDirection: o.dir === 1 ? 'normal' : 'reverse' }}
              >
                {agents(o.r, o.n, o.phase).map((a) => (
                  <line
                    key={`beam-${o.role}-${a.i}`}
                    className={`sw-beam sw-beam-${o.role}${a.i % 2 === 0 ? ' is-active' : ''}`}
                    x1={a.x}
                    y1={a.y}
                    x2={CX}
                    y2={CY}
                    style={{ animationDelay: `${(a.i * 0.37).toFixed(2)}s` }}
                  />
                ))}
                {agents(o.r, o.n, o.phase).map((a) => (
                  <g key={`agent-${o.role}-${a.i}`} transform={`translate(${a.x} ${a.y})`}>
                    <g
                      className="sw-counter"
                      style={{ animationDuration: `${o.dur}s`, animationDirection: o.dir === 1 ? 'reverse' : 'normal' }}
                    >
                      <circle className={`sw-agent sw-agent-${o.role}`} r="15" />
                      <g className={`sw-icon sw-icon-${o.role}`}>
                        <RoleGlyph role={o.role} size={17} />
                      </g>
                    </g>
                  </g>
                ))}
              </g>
            ))}

            {/* the asset */}
            <circle className="sw-pulse" cx={CX} cy={CY} r="58" />
            <circle className="sw-pulse sw-pulse-2" cx={CX} cy={CY} r="58" />
            <g transform={`translate(${CX} ${CY})`}>
              <rect className="sw-asset" x="-78" y="-40" width="156" height="80" rx="16" />
              <g transform="translate(-48 0)" className="sw-asset-icon">
                <RoleGlyph role="asset" size={30} strokeWidth={1.8} />
              </g>
              <text className="sw-asset-label" x="-26" y="-3">Your asset</text>
              <text className="sw-asset-sub" x="-26" y="15">app.example.com</text>

              <circle className="sw-hit" cx="70" cy="-30" r="5" />
              <circle className="sw-hit sw-hit-2" cx="-74" cy="26" r="5" />
              <circle className="sw-hit sw-hit-3" cx="40" cy="38" r="5" />
            </g>

            {/* verified finding badge */}
            <g className="sw-badge" transform={`translate(${CX + 64} ${CY - 92})`}>
              <rect x="0" y="0" width="150" height="34" rx="17" />
              <g transform="translate(19 17)" className="sw-badge-icon">
                <RoleGlyph role="verify" size={18} />
              </g>
              <text x="36" y="22">RZ-0142 verified</text>
            </g>
          </svg>
          <SwarmFeed />
        </div>
      </div>
    </section>
  );
}
