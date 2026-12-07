import type { Metadata } from 'next';
import { db } from '@/lib/db';

export const metadata: Metadata = { title: 'Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const fmt = (d: Date | string | null) =>
  d ? new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC' : '—';

export default async function AdminPage() {
  const [engagements, leads] = await Promise.all([db().listEngagements(100), db().listLeads(50)]);

  return (
    <div className="wrap">
      <section className="page-hero">
        <span className="eyebrow">Admin</span>
        <h1 className="h2">Engagements</h1>
        <p className="muted">Latest 100 submitted targets. Discovery results and verification status update automatically.</p>
      </section>

      <div className="table-wrap" style={{ marginTop: 32 }}>
        <table className="compare admin-table">
          <thead>
            <tr>
              <th scope="col">Ref</th>
              <th scope="col">Target</th>
              <th scope="col">Email</th>
              <th scope="col">Status</th>
              <th scope="col">Exposures</th>
              <th scope="col">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {engagements.length === 0 && (
              <tr><td colSpan={6}>No targets yet. They appear here as soon as someone submits the form.</td></tr>
            )}
            {engagements.map((e) => (
              <tr key={e.ref}>
                <th scope="row" className="mono">{e.ref}</th>
                <td><strong>{e.host}</strong><br /><span className="small muted">{e.type} · {e.rootDomain}</span></td>
                <td>{e.email}</td>
                <td>
                  {e.status}
                  {e.verifyMethod && <><br /><span className="small muted">via {e.verifyMethod}</span></>}
                  {e.discoveryError && <><br /><span className="small muted">{e.discoveryError}</span></>}
                </td>
                <td>
                  {e.discovery
                    ? `${e.discovery.counts.exposures} · ${e.discovery.counts.liveHosts} live hosts`
                    : '—'}
                </td>
                <td className="small">{fmt(e.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="section">
        <h2 className="h3" style={{ marginBottom: 20 }}>Leads</h2>
        <div className="table-wrap">
          <table className="compare admin-table">
            <thead>
              <tr>
                <th scope="col">Kind</th>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Message</th>
                <th scope="col">Received</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 && <tr><td colSpan={5}>No messages yet.</td></tr>}
              {leads.map((l) => (
                <tr key={l.id}>
                  <th scope="row">{l.kind}</th>
                  <td>{l.name}{l.company && <><br /><span className="small muted">{l.company}</span></>}</td>
                  <td>{l.email}</td>
                  <td style={{ maxWidth: 420, whiteSpace: 'pre-wrap' }}>{l.message || '—'}</td>
                  <td className="small">{fmt(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
