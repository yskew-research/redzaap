import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ApproveButton from '@/components/ApproveButton';
import { getEngagementForApproval } from '@/lib/engagements';

export const metadata: Metadata = { title: 'Approve testing', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> };

export default async function ApprovePage({ params, searchParams }: Props) {
  const [{ ref }, { t }] = await Promise.all([params, searchParams]);
  const e = await getEngagementForApproval(ref, t);
  if (!e) notFound();
  const already = e.verifiedAt !== null;

  return (
    <div className="wrap">
      <section className="page-hero" aria-labelledby="a-title">
        <span className="tag tag-plain">Engagement {e.ref}</span>
        <h1 id="a-title" className="display">
          Approve security testing for <span className="grad-red">{e.rootDomain}</span>?
        </h1>
        <p className="lede">
          {e.email} asked RedZaap to run a penetration test against {e.rootDomain}. Approve only if you recognise this
          request. Nothing active runs until scope is agreed on a call, and you can stop testing at any time.
        </p>
        {already ? (
          <p className="status is-ok"><span className="status-dot" aria-hidden="true" /><span>This request is already approved.</span></p>
        ) : (
          <ApproveButton engagementRef={e.ref} token={t ?? ''} root={e.rootDomain} />
        )}
        <p className="muted small">Didn’t expect this? Close this page and nothing happens.</p>
      </section>
    </div>
  );
}
