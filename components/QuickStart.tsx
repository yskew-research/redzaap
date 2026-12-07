'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import { TARGET_EVENT } from '@/lib/events';

export default function QuickStart() {
  const [value, setValue] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pathname === '/') {
      window.dispatchEvent(new CustomEvent(TARGET_EVENT, { detail: value }));
      document.getElementById('start')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      router.push(`/?target=${encodeURIComponent(value)}#start`);
    }
  }

  return (
    <form className="quick-start" onSubmit={onSubmit}>
      <label className="visually-hidden" htmlFor="quick-target">Target to test</label>
      <input
        id="quick-target"
        type="text"
        inputMode="url"
        autoComplete="url"
        placeholder="app.yourcompany.com"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <button className="btn btn-primary btn-lg" type="submit">
        Start discovery <ArrowRight className="arrow" aria-hidden="true" />
      </button>
    </form>
  );
}
