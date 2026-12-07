'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';

type Method = 'dns' | 'file' | 'email';
type Status = { state: 'idle' | 'checking' | 'verified' | 'pending' | 'not_found' | 'error'; message: string };

const METHODS: { id: Method; label: string }[] = [
  { id: 'dns', label: 'DNS record' },
  { id: 'file', label: 'File upload' },
  { id: 'email', label: 'Email' },
];
const MAILBOXES = ['admin', 'security', 'hostmaster', 'webmaster', 'postmaster'] as const;

type Props = {
  engagementRef: string;
  accessKey: string;
  rootDomain: string;
  record: string;
  verified: boolean;
  schedulingUrl: string;
};

export default function VerifyPanel({ engagementRef, accessKey, rootDomain, record, verified, schedulingUrl }: Props) {
  const [method, setMethod] = useState<Method>('dns');
  const [mailbox, setMailbox] = useState<(typeof MAILBOXES)[number]>('admin');
  const [status, setStatus] = useState<Status>(
    verified ? { state: 'verified', message: 'Verified. Book your scoping call below.' } : { state: 'idle', message: 'Not verified yet' },
  );
  const [copied, setCopied] = useState(false);
  const uid = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // While an approval email is out, poll until someone approves it.
  useEffect(() => {
    if (status.state !== 'pending') return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/engagements/${engagementRef}?k=${encodeURIComponent(accessKey)}`, { cache: 'no-store' }).catch(() => null);
      const data = res?.ok ? ((await res.json()) as { verified?: boolean }) : null;
      if (data?.verified) setStatus({ state: 'verified', message: 'Approved by email. Book your scoping call below.' });
    }, 10_000);
    return () => clearInterval(timer);
  }, [status.state, engagementRef, accessKey]);

  async function check() {
    setStatus({ state: 'checking', message: method === 'email' ? 'Sending the approval email…' : 'Checking…' });
    try {
      const res = await fetch(`/api/engagements/${engagementRef}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: accessKey, method, mailbox: method === 'email' ? mailbox : undefined }),
      });
      const data = (await res.json().catch(() => ({}))) as { state?: Status['state']; message?: string; error?: string };
      if (!res.ok) return setStatus({ state: 'error', message: data.error || 'The check failed. Try again in a minute.' });
      setStatus({ state: data.state || 'not_found', message: data.message || '' });
    } catch {
      setStatus({ state: 'error', message: 'We couldn’t reach the server. Check your connection and try again.' });
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(record);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable: the value is still selectable */
    }
  }

  function onKey(e: KeyboardEvent, i: number) {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (i + 1) % METHODS.length;
    if (e.key === 'ArrowLeft') next = (i - 1 + METHODS.length) % METHODS.length;
    if (next !== null) {
      e.preventDefault();
      setMethod(METHODS[next].id);
      tabRefs.current[next]?.focus();
    }
  }

  const isVerified = status.state === 'verified';
  const dotClass = isVerified ? 'status is-ok' : status.state === 'idle' ? 'status' : 'status is-wait';

  return (
    <>
      <section className="section split" style={{ alignItems: 'flex-start', paddingTop: 56 }} aria-labelledby={`${uid}-m`}>
        <div className="stack-l">
          <h2 id={`${uid}-m`} className="h3">Choose a method</h2>
          <div className="tablist" role="tablist" aria-label="Verification method" style={{ padding: 0 }}>
            {METHODS.map((m, i) => (
              <button
                key={m.id}
                ref={(el) => { tabRefs.current[i] = el; }}
                className="tab"
                role="tab"
                id={`${uid}-t-${m.id}`}
                aria-controls={`${uid}-p-${m.id}`}
                aria-selected={method === m.id}
                tabIndex={method === m.id ? 0 : -1}
                onClick={() => setMethod(m.id)}
                onKeyDown={(e) => onKey(e, i)}
                disabled={isVerified}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="muted">DNS is the most reliable and covers every subdomain. Use a file if you can’t change DNS quickly.</p>
        </div>

        <div className="card offset">
          <div className="tabpanel" style={{ padding: 0, minHeight: 0 }} role="tabpanel" id={`${uid}-p-dns`} aria-labelledby={`${uid}-t-dns`} hidden={method !== 'dns'}>
            <p>Add this <strong>TXT record</strong> to <strong>{rootDomain}</strong>:</p>
            <div className="copy-row">
              <div className="code-block">{record}</div>
              <button className="btn btn-outline btn-sm" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
            </div>
            <p className="muted small">Host: @ (the root of the domain) · TTL: any</p>
          </div>
          <div className="tabpanel" style={{ padding: 0, minHeight: 0 }} role="tabpanel" id={`${uid}-p-file`} aria-labelledby={`${uid}-t-file`} hidden={method !== 'file'}>
            <p>Create a text file at this address:</p>
            <div className="code-block">https://{rootDomain}/.well-known/redzaap-verify.txt</div>
            <p>Its only content should be:</p>
            <div className="copy-row">
              <div className="code-block">{record}</div>
              <button className="btn btn-outline btn-sm" type="button" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
            </div>
          </div>
          <div className="tabpanel" style={{ padding: 0, minHeight: 0 }} role="tabpanel" id={`${uid}-p-email`} aria-labelledby={`${uid}-t-email`} hidden={method !== 'email'}>
            <p>We’ll send an approval link to an administrative address on <strong>{rootDomain}</strong>. Whoever receives it clicks approve.</p>
            <div className="field">
              <label htmlFor={`${uid}-mailbox`}>Send it to</label>
              <select className="select" id={`${uid}-mailbox`} value={mailbox} onChange={(e) => setMailbox(e.target.value as (typeof MAILBOXES)[number])}>
                {MAILBOXES.map((m) => <option key={m} value={m}>{m}@{rootDomain}</option>)}
              </select>
            </div>
          </div>

          <div className="stack verify-actions">
            {!isVerified && (
              <button className="btn btn-primary" type="button" onClick={check} disabled={status.state === 'checking'}>
                {method === 'email' ? 'Send approval email' : 'I’ve done this, check now'}
              </button>
            )}
            <p className={dotClass} aria-live="polite">
              <span className="status-dot" aria-hidden="true" />
              <span>{status.message}</span>
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card-ink next-band">
          <div className="stack" style={{ maxWidth: 640 }}>
            <h2 className="h3">{isVerified ? 'Book your 15-minute scoping call' : 'Next: a 15-minute scoping call'}</h2>
            <p>Agree targets, exclusions, test accounts and testing windows with your engineer. Testing starts right after.</p>
          </div>
          {isVerified ? (
            <a className="btn btn-light" href={schedulingUrl || '/contact'}>Book a scoping call</a>
          ) : (
            <span className="small" style={{ color: '#C9C3B8' }}>Available once ownership is verified</span>
          )}
        </div>
      </section>
    </>
  );
}
