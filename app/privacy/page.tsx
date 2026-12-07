import type { Metadata } from 'next';
import Legal from '@/components/Legal';
import { site } from '@/lib/config';

export const metadata: Metadata = { title: 'Privacy', description: 'How RedZaap handles the data you submit.' };

export default function PrivacyPage() {
  return (
    <Legal title="Privacy" intro="What we collect, why, and what you can ask us to do with it.">
      <h2>What we collect</h2>
      <ul>
        <li>The targets you submit, the email address you give us, and the IP address and browser that submitted them.</li>
        <li>Results of discovery and testing against your targets, including evidence.</li>
        <li>Messages you send through the contact and sample report forms.</li>
      </ul>
      <h2>Why we collect it</h2>
      <p>To run the engagement you asked for, send you reports, prevent abuse of the service and contact you about scoping and retests. We don’t sell data or use it for advertising.</p>
      <h2>Retention</h2>
      <p>Engagement evidence is kept for the period agreed during scoping, [X] days by default, then deleted. You can ask for earlier deletion at any time.</p>
      <h2>Your rights</h2>
      <p>You can ask to see, correct or delete your data by emailing <a href={`mailto:${site.privacyEmail}`}>{site.privacyEmail}</a>.</p>
      <h2>Contact</h2>
      <p>[Company legal name], [address]. Questions: <a href={`mailto:${site.privacyEmail}`}>{site.privacyEmail}</a>.</p>
    </Legal>
  );
}
