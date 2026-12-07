'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';

type Props = {
  kind: 'contact' | 'sample-report';
  submitLabel: string;
  successTitle: string;
  successBody: string;
};

export default function LeadForm({ kind, submitLabel, successTitle, successBody }: Props) {
  const [values, setValues] = useState({ name: '', email: '', company: '', message: '', website: '' });
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));

  function fail(message: string, field?: string) {
    setError({ message, field });
    if (field) formRef.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!values.name.trim()) return fail('Name is required.', 'name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) return fail('Enter a valid work email.', 'email');
    if (kind === 'contact' && !values.message.trim()) return fail('Tell us what you’d like tested.', 'message');

    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, ...values }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) return fail(data.error || 'Something went wrong. Try again in a minute.');
      setDone(true);
      setTimeout(() => doneRef.current?.focus(), 0);
    } catch {
      fail('We couldn’t reach the server. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="card offset stack" role="status">
        <h3 className="h3" ref={doneRef} tabIndex={-1}>{successTitle}</h3>
        <p className="muted">{successBody}</p>
        <p><Link className="btn btn-primary" href="/#start">Submit a target</Link></p>
      </div>
    );
  }

  const invalid = (f: string) => (error?.field === f ? true : undefined);

  return (
    <form ref={formRef} className="card offset stack lead-form" onSubmit={onSubmit} noValidate>
      <div className="field-row">
      <div className="field">
        <label htmlFor={`${kind}-name`}>Name</label>
        <input className="input" id={`${kind}-name`} name="name" autoComplete="name" value={values.name} onChange={set('name')} aria-invalid={invalid('name')} />
      </div>
      <div className="field">
        <label htmlFor={`${kind}-email`}>Work email</label>
        <input className="input" id={`${kind}-email`} name="email" type="email" autoComplete="email" value={values.email} onChange={set('email')} aria-invalid={invalid('email')} />
      </div>
      </div>
      <div className="field">
        <label htmlFor={`${kind}-company`}>Company</label>
        <input className="input" id={`${kind}-company`} name="company" autoComplete="organization" value={values.company} onChange={set('company')} />
      </div>
      {kind === 'contact' && (
        <div className="field">
          <label htmlFor="contact-message">What would you like tested?</label>
          <textarea
            className="textarea"
            id="contact-message"
            name="message"
            placeholder="Apps, APIs or domains, any deadlines, and what the report is for."
            value={values.message}
            onChange={set('message')}
            aria-invalid={invalid('message')}
          />
        </div>
      )}
      <label className="hp" aria-hidden="true">
        Leave empty
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" value={values.website} onChange={set('website')} />
      </label>
      <p className="form-error" role="alert">{error?.message}</p>
      <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={busy}>
        {busy ? 'Sending…' : submitLabel}
      </button>
    </form>
  );
}
