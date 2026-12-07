import type { Metadata } from 'next';
import Link from 'next/link';
import LeadForm from '@/components/LeadForm';
import { site } from '@/lib/config';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Talk to a RedZaap engineer about testing several apps, APIs or environments.',
};

export default function ContactPage() {
  return (
    <div className="wrap">
      <section className="hero align-start" aria-labelledby="c-title">
        <div className="hero-copy">
          <span className="tag">Contact</span>
          <h1 id="c-title" className="display">
            Talk to <span className="red">an engineer.</span>
          </h1>
          <p className="lede">
            Testing several apps, a complex API or an unusual environment? Tell us about it and an engineer will reply
            by email. You can also write to <a className="red" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
          </p>
          <div className="stack">
            <p><strong>Single target?</strong> You don’t need to talk to anyone. <Link className="red" href="/#start">Submit it here</Link> and get your attack surface report in minutes.</p>
            <p><strong>Found a vulnerability in RedZaap?</strong> See our <Link className="red" href="/responsible-disclosure">responsible disclosure policy</Link>.</p>
          </div>
        </div>
        <div className="hero-side">
          <LeadForm
            kind="contact"
            submitLabel="Send message"
            successTitle="Message sent."
            successBody="An engineer will reply by email. Meanwhile, you can submit a single target and get your attack surface report right away."
          />
        </div>
      </section>
    </div>
  );
}
