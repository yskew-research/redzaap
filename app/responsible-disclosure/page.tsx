import type { Metadata } from 'next';
import Legal from '@/components/Legal';
import { site } from '@/lib/config';

export const metadata: Metadata = { title: 'Responsible disclosure', description: 'How to report a security vulnerability in RedZaap.' };

export default function DisclosurePage() {
  return (
    <Legal title="Found a flaw in RedZaap?" intro="We test other people’s systems for a living, so we welcome reports about ours.">
      <h2>How to report</h2>
      <p>Email <a href={`mailto:${site.securityEmail}`}>{site.securityEmail}</a> with a description, steps to reproduce and the impact you observed. We’ll confirm we’ve received it and keep you updated until it’s fixed.</p>
      <h2>In scope</h2>
      <ul>
        <li>This website and its APIs</li>
        <li>The RedZaap customer portal and reports</li>
      </ul>
      <h2>Please don’t</h2>
      <ul>
        <li>Access or modify data that isn’t yours</li>
        <li>Run denial-of-service or social engineering tests</li>
        <li>Publicly disclose before we’ve had a chance to fix the issue</li>
      </ul>
      <h2>Our promise</h2>
      <p>If you act in good faith and follow this policy, we won’t pursue legal action, we’ll keep you updated and we’ll credit you if you’d like.</p>
    </Legal>
  );
}
