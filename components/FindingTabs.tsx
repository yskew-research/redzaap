'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';

const TABS = [
  {
    id: 'path',
    label: 'Attack path',
    rows: [
      ['1', 'Signed in as tenant B, a low-privilege user'],
      ['2', 'GET /v2/invoices/8812 returned tenant A’s invoice'],
      ['3', 'The invoice exposed the owner’s pending reset token'],
      ['4', 'Replaying the token gave a tenant A admin session'],
    ],
  },
  {
    id: 'exploit',
    label: 'Exploit',
    rows: [
      ['REQ', 'GET /v2/invoices/8812  Authorization: Bearer <tenant-B>'],
      ['RES', '200 OK {"tenant":"A","owner":"ops@…","reset":"…"}'],
      ['RUN', 'Reproduced 3 of 3 attempts · signed off by the engagement engineer'],
    ],
  },
  {
    id: 'fix',
    label: 'Fix',
    rows: [
      ['WHY', 'The invoice lookup trusts the ID and never checks the caller’s tenant'],
      ['FIX', 'WHERE id = :id AND tenant_id = :caller_tenant'],
      ['ALSO', 'Remove reset tokens from invoice payloads'],
    ],
  },
  {
    id: 'retest',
    label: 'Retest',
    rows: [
      ['DEP', 'Fix deployed to production'],
      ['RUN', 'Exploit re-run: 403 Forbidden'],
      ['OK', 'Closed and included in the attestation letter'],
    ],
  },
];

export default function FindingTabs() {
  const [active, setActive] = useState(0);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(e: KeyboardEvent, i: number) {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = TABS.length - 1;
    if (next !== null) {
      e.preventDefault();
      setActive(next);
      refs.current[next]?.focus();
    }
  }

  return (
    <div className="card finding offset-red">
      <div className="window-bar">
        <div className="dots" aria-hidden="true"><i /><i /><i /></div>
        <span className="mono">RZ-0142 · example finding</span>
      </div>
      <div className="finding-head">
        <h3>Cross-tenant invoice access leads to account takeover</h3>
        <span className="sev sev-critical">Critical · proven</span>
      </div>
      <div className="tablist" role="tablist" aria-label="Finding detail">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            className="tab"
            role="tab"
            id={`${uid}-tab-${t.id}`}
            aria-controls={`${uid}-panel-${t.id}`}
            aria-selected={active === i}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t, i) => (
        <div
          key={t.id}
          className="tabpanel"
          role="tabpanel"
          id={`${uid}-panel-${t.id}`}
          aria-labelledby={`${uid}-tab-${t.id}`}
          hidden={active !== i}
        >
          {t.rows.map(([k, v]) => (
            <div className="kv" key={k + v}>
              <code>{k}</code>
              <span>{v}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
