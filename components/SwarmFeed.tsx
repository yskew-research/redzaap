'use client';

import { useEffect, useState } from 'react';
import type { RoleKey } from './SwarmIcons';

/** Illustrative activity from one engagement, replayed as a rolling log. */
const EVENTS: { role: RoleKey; agent: string; text: string }[] = [
  { role: 'recon', agent: 'recon-04', text: 'mapped 38 routes under /api/v2' },
  { role: 'recon', agent: 'recon-11', text: 'found login flow on auth.example.com' },
  { role: 'exploit', agent: 'exploit-07', text: 'testing object access on /invoices/{id}' },
  { role: 'exploit', agent: 'exploit-02', text: 'cross-tenant read returned 200' },
  { role: 'chain', agent: 'chain-03', text: 'invoice leaks reset token → account takeover path' },
  { role: 'recon', agent: 'recon-09', text: 'staging.example.com is publicly reachable' },
  { role: 'verify', agent: 'verify-01', text: 'reproduced RZ-0142 from scratch · 3 of 3' },
  { role: 'exploit', agent: 'exploit-14', text: 'probing JWT handling on /session' },
  { role: 'verify', agent: 'verify-05', text: 'could not reproduce RZ-0147 · discarded' },
  { role: 'chain', agent: 'chain-06', text: 'SSRF + metadata access → cloud credentials path' },
  { role: 'verify', agent: 'verify-02', text: 'evidence captured · sent for engineer sign-off' },
];

const VISIBLE = 5;

export default function SwarmFeed() {
  const [start, setStart] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setStart((s) => (s + 1) % EVENTS.length), 1700);
    return () => clearInterval(t);
  }, []);

  const rows = Array.from({ length: VISIBLE }, (_, i) => EVENTS[(start + i) % EVENTS.length]);

  return (
    <div className="swarm-feed" aria-label="Example of agent activity during an engagement">
      <div className="swarm-feed-head">
        <span className="swarm-live" aria-hidden="true" />
        Swarm activity <span className="swarm-feed-note">example engagement</span>
      </div>
      <ol className="plain-list">
        {rows.map((e, i) => (
          <li key={`${start}-${i}`} className={i === VISIBLE - 1 ? 'is-new' : undefined}>
            <span className={`swarm-tag swarm-tag-${e.role}`}>{e.agent}</span>
            <span>{e.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
