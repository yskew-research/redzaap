'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import SwarmCanvas, { type SwarmMode } from './SwarmCanvas';
import { PREVIEW_EVENT } from '@/lib/events';

const PHASES: Record<SwarmMode, { n: string; name: string; stats: [string, string][] }> = {
  idle: { n: '00', name: 'Standing by', stats: [['Agents', '100'], ['Surface', '—'], ['Findings', '—']] },
  recon: { n: '01', name: 'Map', stats: [['Agents', '100'], ['Surface', '16 nodes'], ['Findings', '0']] },
  exploit: { n: '02', name: 'Attack', stats: [['Agents', '100'], ['Attempts', '1,906'], ['Candidates', '6']] },
  chain: { n: '03', name: 'Chain', stats: [['Agents', '100'], ['Paths', '1 to admin'], ['Candidates', '6']] },
  verify: { n: '04', name: 'Verify', stats: [['Confirmed', '4'], ['Discarded', '2'], ['Signed off', '4']] },
  report: { n: '05', name: 'Deliver', stats: [['Proven', '4'], ['False pos.', '0'], ['Retest', 'Included']] },
};

const DEFAULT_TARGET = 'app.yourcompany.com';

/**
 * Scroll-driven story: a sticky stage running the agent swarm, and a track of
 * chapters. Each child marked `data-mode` switches the swarm's phase when it
 * reaches the middle of the viewport.
 */
export default function Story({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<SwarmMode>('idle');
  const [target, setTarget] = useState(DEFAULT_TARGET);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPreview = (e: Event) => {
      const v = String((e as CustomEvent<string>).detail || '').trim();
      setTarget(v ? v.slice(0, 40) : DEFAULT_TARGET);
    };
    window.addEventListener(PREVIEW_EVENT, onPreview);
    return () => window.removeEventListener(PREVIEW_EVENT, onPreview);
  }, []);

  useEffect(() => {
    const els = Array.from(track.current?.querySelectorAll<HTMLElement>('[data-mode]') ?? []);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setMode(e.target.getAttribute('data-mode') as SwarmMode);
            els.forEach((el) => el.classList.toggle('is-active', el === e.target));
          }
        }
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const p = PHASES[mode];

  return (
    <section className="story" aria-label="RedZaap engagement, phase by phase">
      <div className="story-track" ref={track}>{children}</div>
      <div className="story-stage">
        <div className="stage-frame">
          <SwarmCanvas mode={mode} target={target} />
          <div className="hud hud-tl" aria-hidden="true">
            <span>RZ // SWARM SIMULATION</span>
            <b>{target}</b>
          </div>
          <div className="hud hud-tr" aria-hidden="true">
            <span>Phase {p.n}/05</span>
            <b key={mode} className="hud-phase">{p.name}</b>
          </div>
          <dl className="hud hud-bl" aria-hidden="true">
            {p.stats.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd key={mode + v}>{v}</dd></div>
            ))}
          </dl>
          <ul className="hud hud-br" aria-hidden="true">
            <li><i className="r0" />Recon</li>
            <li><i className="r1" />Exploit</li>
            <li><i className="r2" />Chain</li>
            <li><i className="r3" />Verify</li>
          </ul>
          <span className="crop crop-tl" aria-hidden="true" />
          <span className="crop crop-tr" aria-hidden="true" />
          <span className="crop crop-bl" aria-hidden="true" />
          <span className="crop crop-br" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
