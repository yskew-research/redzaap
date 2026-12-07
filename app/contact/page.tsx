import type { Metadata } from 'next';
import Link from 'next/link';
import { Bug, Mail, Target } from 'lucide-react';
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
          <span className="eyebrow">Contact</span>
          <h1 id="c-title" className="display">
            <span className="grad">Talk to</span> <span className="grad-red">an engineer.</span>
          </h1>
          <p className="lede">
            Testing several apps, a complex API or an unusual environment? Tell us about it and an engineer, not a sales
            rep, will reply by email.
          </p>
          <div className="contact-cards">
            <div className="card mini">
              <span className="icon-badge is-red"><Target aria-hidden="true" /></span>
              <div>
                <h3>Single target?</h3>
                <p>No call needed. <Link className="red" href="/#start">Submit it here</Link> and get your attack surface report in minutes.</p>
              </div>
            </div>
            <div className="card mini">
              <span className="icon-badge"><Mail aria-hidden="true" /></span>
              <div>
                <h3>Prefer email?</h3>
                <p>Write to <a className="red" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.</p>
              </div>
            </div>
            <div className="card mini">
              <span className="icon-badge"><Bug aria-hidden="true" /></span>
              <div>
                <h3>Found a flaw in RedZaap?</h3>
                <p>See our <Link className="red" href="/responsible-disclosure">responsible disclosure policy</Link>.</p>
              </div>
            </div>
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
