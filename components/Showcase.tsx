'use client';

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export type ShowcasePanel = {
  id: string;
  icon: ReactNode;
  title: string;
  text: string;
  content: ReactNode;
};

/**
 * One section, several stories: a vertical tab list on the left and a
 * fixed-height stage on the right. Every panel stays in the HTML (hidden),
 * so the content is still indexable and works without JS on first paint.
 */
export default function Showcase({ panels, label }: { panels: ShowcasePanel[]; label: string }) {
  const [active, setActive] = useState(0);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(e: KeyboardEvent, i: number) {
    let next: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % panels.length;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + panels.length) % panels.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = panels.length - 1;
    if (next !== null) {
      e.preventDefault();
      setActive(next);
      refs.current[next]?.focus();
    }
  }

  return (
    <div className="showcase">
      <div className="showcase-tabs" role="tablist" aria-label={label} aria-orientation="vertical">
        {panels.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => { refs.current[i] = el; }}
            className="showcase-tab"
            role="tab"
            id={`${uid}-t-${p.id}`}
            aria-controls={`${uid}-p-${p.id}`}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className="showcase-icon" aria-hidden="true">{p.icon}</span>
            <span className="showcase-copy">
              <strong>{p.title}</strong>
              <span>{p.text}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="showcase-stage">
        {panels.map((p, i) => (
          <div
            key={p.id}
            className="showcase-panel"
            role="tabpanel"
            id={`${uid}-p-${p.id}`}
            aria-labelledby={`${uid}-t-${p.id}`}
            hidden={active !== i}
          >
            {p.content}
          </div>
        ))}
      </div>
    </div>
  );
}
