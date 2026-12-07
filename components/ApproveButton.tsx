'use client';

import { useState } from 'react';

export default function ApproveButton({ engagementRef, token, root }: { engagementRef: string; token: string; root: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function approve() {
    setState('busy');
    try {
      const res = await fetch(`/api/engagements/${engagementRef}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState('error');
        setMessage(data.error || 'This approval link is not valid.');
        return;
      }
      setState('done');
      setMessage(`Approved. Testing of ${root} can now be scoped with the requester. Thank you.`);
    } catch {
      setState('error');
      setMessage('We couldn’t reach the server. Try again in a minute.');
    }
  }

  return (
    <div className="stack">
      {state !== 'done' && (
        <button className="btn btn-primary" type="button" onClick={approve} disabled={state === 'busy'}>
          {state === 'busy' ? 'Approving…' : `Approve testing of ${root}`}
        </button>
      )}
      <p className={state === 'done' ? 'status is-ok' : 'status'} aria-live="polite">
        {message && <span className="status-dot" aria-hidden="true" />}
        <span>{message}</span>
      </p>
    </div>
  );
}
