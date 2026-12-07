'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Cloud, Code2, Globe, Lock, Network, Check } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { PREVIEW_EVENT, TARGET_EVENT } from '@/lib/events';

type TargetType = 'web' | 'api' | 'surface' | 'cloud';

const TYPES: { value: TargetType; label: string; hint: string; field: string; placeholder: string; icon: LucideIcon }[] = [
  { value: 'web', icon: Globe, label: 'Web app', hint: 'Login, flows, logic', field: 'Application URL', placeholder: 'https://app.yourcompany.com' },
  { value: 'api', icon: Code2, label: 'API', hint: 'REST or GraphQL', field: 'API base URL', placeholder: 'https://api.yourcompany.com' },
  { value: 'surface', icon: Network, label: 'Attack surface', hint: 'Domain and subdomains', field: 'Root domain', placeholder: 'yourcompany.com' },
  { value: 'cloud', icon: Cloud, label: 'Cloud', hint: 'External cloud exposure', field: 'Primary domain', placeholder: 'yourcompany.com' },
];

function hostOf(value: string) {
  return value.trim().replace(/^[a-z]+:\/\//i, '').replace(/[/?#].*$/, '').toLowerCase();
}
function looksLikeTarget(value: string) {
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/i.test(hostOf(value));
}

export default function TargetWizard() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [type, setType] = useState<TargetType>('web');
  const [target, setTarget] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState('');
  const [error, setError] = useState<{ message: string; field?: 'target' | 'email' | 'consent' } | null>(null);
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState('');

  const targetRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);

  const meta = TYPES.find((t) => t.value === type)!;

  // Prefill from ?target= and from the quick-start box elsewhere on the page.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('target');
    if (fromUrl) {
      setTarget(fromUrl);
      setTimeout(() => targetRef.current?.focus(), 50);
    }
    const onTarget = (e: Event) => {
      const value = (e as CustomEvent<string>).detail || '';
      setStep(1);
      setError(null);
      setTarget(value);
      setTimeout(() => targetRef.current?.focus({ preventScroll: true }), 350);
    };
    window.addEventListener(TARGET_EVENT, onTarget);
    return () => window.removeEventListener(TARGET_EVENT, onTarget);
  }, []);

  // Let the swarm stage show the target as it's typed.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(PREVIEW_EVENT, { detail: hostOf(target) }));
  }, [target]);

  useEffect(() => {
    if (!error?.field) return;
    ({ target: targetRef, email: emailRef, consent: consentRef })[error.field].current?.focus();
  }, [error]);

  useEffect(() => {
    if (step === 2) emailRef.current?.focus();
    if (step === 3) doneHeading.current?.focus();
  }, [step]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;

    if (step === 1) {
      if (!target.trim()) return setError({ message: 'Enter a URL, API or domain to test.', field: 'target' });
      if (!looksLikeTarget(target)) {
        return setError({ message: 'That doesn’t look like a domain or URL. Try something like app.yourcompany.com.', field: 'target' });
      }
      setError(null);
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return setError({ message: 'Enter a work email so we can send the report.', field: 'email' });
      }
      if (!consent) return setError({ message: 'Confirm that you own this target or are authorized to test it.', field: 'consent' });

      setBusy(true);
      setError(null);
      try {
        const res = await fetch('/api/engagements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type, target: target.trim(), email: email.trim(), authorized: true, website }),
        });
        const data = (await res.json().catch(() => ({}))) as { ref?: string; error?: string };
        if (!res.ok || !data.ref) {
          setError({ message: data.error || 'Something went wrong. Try again in a minute.', field: res.status === 400 ? 'target' : undefined });
          if (res.status === 400 && /target|domain|URL/i.test(data.error || '')) setStep(1);
          return;
        }
        setRef(data.ref);
        setStep(3);
      } catch {
        setError({ message: 'We couldn’t reach the server. Check your connection and try again.' });
      } finally {
        setBusy(false);
      }
      return;
    }

    // step 3: start over
    setStep(1);
    setTarget('');
    setEmail('');
    setConsent(false);
    setRef('');
    setTimeout(() => targetRef.current?.focus(), 0);
  }

  const host = hostOf(target) || 'this target';
  const label = step === 1 ? 'Continue' : step === 2 ? (busy ? 'Opening engagement…' : 'Open my engagement') : 'Submit another target';

  return (
    <form className="wizard" onSubmit={onSubmit} noValidate aria-label="Submit a target">
      <div className="wizard-top">
        <span className="live">Free discovery report</span>
        <span className="mono">Step {step} of 3</span>
      </div>
      <ol className="progress" aria-label="Progress">
        {['Target', 'Report to', 'Done'].map((s, i) => (
          <li key={s} className={i < step ? 'is-done' : undefined} aria-current={i === step - 1 ? 'step' : undefined}>
            {s}
          </li>
        ))}
      </ol>

      {step === 1 && (
        <div className="wizard-step is-entering">
          <h2>What should we test?</h2>
          <fieldset className="choice-grid">
            <legend className="visually-hidden">Target type</legend>
            {TYPES.map((t) => (
              <label className="choice" key={t.value}>
                <input type="radio" name="type" value={t.value} checked={type === t.value} onChange={() => setType(t.value)} />
                <span>
                  <t.icon aria-hidden="true" />
                  <strong>{t.label}</strong>
                  <small>{t.hint}</small>
                </span>
              </label>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor="target">{meta.field}</label>
            <input
              ref={targetRef}
              className="input mono"
              id="target"
              name="target"
              type="text"
              inputMode="url"
              autoComplete="url"
              placeholder={meta.placeholder}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              aria-invalid={error?.field === 'target' || undefined}
              aria-describedby="wizard-error"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="wizard-step is-entering">
          <h2>Where should the report go?</h2>
          <div className="field">
            <label htmlFor="email">Work email</label>
            <input
              ref={emailRef}
              className="input"
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={error?.field === 'email' || undefined}
              aria-describedby="wizard-error"
            />
          </div>
          <label className="check">
            <input ref={consentRef} id="consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              I own <strong>{host}</strong> or am authorized to have it tested. Nothing active runs until ownership is verified.
            </span>
          </label>
          <label className="hp" aria-hidden="true">
            Leave empty
            <input type="text" name="company_website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
      )}

      {step === 3 && (
        <div className="wizard-step is-entering" role="status">
          <div className="done-icon" aria-hidden="true"><Check /></div>
          <span className="sev sev-ok ref-pill">{ref} · open</span>
          <h2 ref={doneHeading} tabIndex={-1}>
            You’re in. Check {email.trim()}.
          </h2>
          <div className="next-list">
            <div>
              <span><strong>Attack surface report</strong> for {host}</span>
              <span>In minutes</span>
            </div>
            <div>
              <span><strong>Verify ownership</strong> with the link in that email</span>
              <span>When you’re ready</span>
            </div>
            <div>
              <span><strong>Full pentest report</strong></span>
              <span>Date agreed at scoping</span>
            </div>
          </div>
        </div>
      )}

      <p className="form-error" id="wizard-error" role="alert">
        {error && <AlertCircle size={16} aria-hidden="true" />}
        {error?.message}
      </p>
      <div className="wizard-actions">
        {step === 2 && (
          <button className="btn btn-outline btn-lg" type="button" onClick={() => { setError(null); setStep(1); }}>
            Back
          </button>
        )}
        <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
          {label}
          {step !== 3 && !busy && <ArrowRight className="arrow" aria-hidden="true" />}
        </button>
      </div>
      {step !== 3 && (
        <p className="wizard-foot">
          <Lock aria-hidden="true" />
          Passive only until you verify ownership. Nothing touches your servers.
        </p>
      )}
    </form>
  );
}
