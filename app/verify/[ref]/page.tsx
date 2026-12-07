import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import VerifyPanel from '@/components/VerifyPanel';
import { getEngagementForKey, verificationRecord } from '@/lib/engagements';
import { site } from '@/lib/config';

export const metadata: Metadata = { title: 'Verify ownership', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ k?: string }> };

export default async function VerifyPage({ params, searchParams }: Props) {
  const [{ ref }, { k }] = await Promise.all([params, searchParams]);
  const e = await getEngagementForKey(ref, k);
  if (!e) notFound();

  const verified = e.verifiedAt !== null;
  const d = e.discovery;

  return (
    <div className="wrap">
      <section className="page-hero" aria-labelledby="v-title">
        <span className="tag tag-plain">Engagement {e.ref}</span>
        <h1 id="v-title" className="display">
          {verified ? 'Verified: ' : 'Verify that you own '}
          <span className="grad-red">{e.rootDomain}</span>
        </h1>
        <p className="lede">
          {verified
            ? 'Ownership is confirmed. Book your scoping call and testing starts right after.'
            : 'Until you do, we only look from the outside. Pick one method below; it takes a few minutes.'}
        </p>
        {d && (
          <div className="chips">
            <span className="chip">{d.counts.subdomains} subdomains</span>
            <span className="chip">{d.counts.liveHosts} live hosts</span>
            <span className="chip">{d.counts.exposures} exposures</span>
          </div>
        )}
      </section>

      <VerifyPanel
        engagementRef={e.ref}
        accessKey={e.accessKey}
        rootDomain={e.rootDomain}
        record={verificationRecord(e)}
        verified={verified}
        schedulingUrl={site.schedulingUrl}
      />
    </div>
  );
}
