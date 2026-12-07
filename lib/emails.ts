import 'server-only';
import { esc, type OutgoingEmail } from './email';
import type { DiscoveryResult, Severity } from './discovery';
import { site } from './config';

/* Email-safe building blocks: tables and inline styles only. */

const FONT = "'Bricolage Grotesque',Helvetica,Arial,sans-serif";
const MONO = 'Menlo,Consolas,monospace';

const SEV: Record<Severity, [string, string, string]> = {
  high: ['#FDE4E2', '#B3211B', 'High'],
  medium: ['#FFF1D6', '#8A5300', 'Medium'],
  low: ['#EEEAE2', '#4A453D', 'Low'],
  info: ['#EEEAE2', '#4A453D', 'Info'],
};

function frame(ref: string, preheader: string, inner: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#E9E5DC;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#E9E5DC;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="640" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:640px;background:#F4F1EA;border:2px solid #161412;border-radius:20px;font-family:${FONT};color:#161412;">
<tr><td style="padding:20px 28px;border-bottom:2px solid #161412;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-size:22px;font-weight:800;letter-spacing:-0.5px;"><span style="color:#D62C1C;">&#9670;</span> redzaap</td>
<td align="right" style="font-family:${MONO};font-size:12px;color:#5C564C;">${esc(ref)}</td>
</tr></table></td></tr>
${inner}
<tr><td style="padding:24px 28px 28px;font-size:13px;line-height:1.55;color:#5C564C;">
You&rsquo;re receiving this because this target was submitted at ${esc(site.url.replace(/^https?:\/\//, ''))}. If that wasn&rsquo;t you, reply and we&rsquo;ll delete it.<br>
<a href="${site.url}/rules-of-engagement" style="color:#5C564C;">Rules of engagement</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, label: string, dark = false): string {
  return `<a href="${href}" style="display:inline-block;background:${dark ? '#F4F1EA' : '#D62C1C'};color:${dark ? '#161412' : '#FFFFFF'};text-decoration:none;border-radius:999px;padding:15px 24px;font-weight:800;font-size:16px;">${esc(label)}</a>`;
}

function seconds(ms: number): string {
  const s = Math.max(1, Math.round(ms / 1000));
  return s < 90 ? `${s} seconds` : `${Math.round(s / 60)} minutes`;
}

export function discoveryReportEmail(opts: {
  ref: string;
  email: string;
  host: string;
  result: DiscoveryResult;
  verifyUrl: string;
}): OutgoingEmail {
  const { ref, host, result, verifyUrl } = opts;
  const root = result.rootDomain;
  const c = result.counts;
  const top = result.exposures.filter((e) => e.severity !== 'info').slice(0, 6);
  const highs = result.exposures.filter((e) => e.severity === 'high').length;

  const subject = c.exposures
    ? `Your attack surface report for ${root}: ${c.exposures} exposure${c.exposures === 1 ? '' : 's'} to review`
    : `Your attack surface report for ${root}`;

  const stat = (n: number, label: string, red = false) =>
    `<td width="25%" style="padding:0 4px;"><div style="background:${red ? '#D62C1C' : '#FFFFFF'};color:${red ? '#FFFFFF' : '#161412'};border:2px solid #161412;border-radius:14px;padding:14px;"><div style="font-size:30px;font-weight:800;">${n}</div><div style="font-size:13px;color:${red ? '#FFE3DF' : '#5C564C'};">${label}</div></div></td>`;

  const exposureRows = top.length
    ? top
        .map((e) => {
          const [bg, fg, label] = SEV[e.severity];
          return `<div style="background:#FFFFFF;border:2px solid ${e.severity === 'high' ? '#161412' : '#D9D3C7'};border-radius:14px;padding:16px 18px;margin-bottom:10px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="font-size:17px;font-weight:800;">${esc(e.title)}</td>
<td align="right" style="white-space:nowrap;"><span style="background:${bg};color:${fg};border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800;">${label}</span></td>
</tr></table>
<div style="font-family:${MONO};font-size:13px;color:#5C564C;margin:6px 0;">${esc(e.asset)}</div>
<div style="font-size:15px;line-height:1.5;color:#4A453D;">${esc(e.detail)}</div></div>`;
        })
        .join('')
    : `<div style="background:#FFFFFF;border:2px solid #D9D3C7;border-radius:14px;padding:16px 18px;font-size:15px;line-height:1.5;color:#4A453D;">Nothing stood out from the outside. That&rsquo;s a good start, but outside-in checks can&rsquo;t see broken access control, injection or logic flaws. That&rsquo;s what the full pentest is for.</div>`;

  const assets = result.hosts
    .filter((h) => h.ips.length)
    .slice(0, 25)
    .map((h) => `${esc(h.name)} <span style="color:#8A847A;">${esc(h.ips[0])}</span>`)
    .join('<br>');
  const more = result.counts.liveHosts > 25 ? `<br><span style="color:#6E685E;">+ ${result.counts.liveHosts - 25} more</span>` : '';
  const ctNote =
    result.sources.certificateTransparency === 'unavailable'
      ? '<p style="margin:12px 0 0;font-size:13px;color:#6E685E;">Certificate transparency logs were unavailable during this run, so this list may be incomplete. The full engagement repeats discovery.</p>'
      : '';

  const inner = `
<tr><td style="padding:32px 28px 8px;">
<p style="margin:0 0 14px;"><span style="display:inline-block;background:#161412;color:#F4F1EA;border-radius:999px;padding:6px 12px;font-family:${MONO};font-size:12px;">Discovery complete in ${seconds(result.durationMs)}</span></p>
<h1 style="margin:0 0 14px;font-size:36px;line-height:1.04;font-weight:800;letter-spacing:-1.2px;">Here&rsquo;s what an attacker sees at <span style="color:#D62C1C;">${esc(root)}</span>.</h1>
<p style="margin:0;font-size:17px;line-height:1.55;color:#4A453D;">We mapped ${esc(root)} from the outside, the way an attacker would, for your submitted target ${esc(host)}. Nothing active has run: this report uses only certificate transparency logs and public DNS.</p>
</td></tr>
<tr><td style="padding:20px 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
${stat(c.subdomains, 'Subdomains')}${stat(c.liveHosts, 'Live hosts')}${stat(c.ipAddresses, 'IP addresses')}${stat(c.exposures, 'Exposures', true)}
</tr></table></td></tr>
<tr><td style="padding:12px 28px 8px;">
<h2 style="margin:0 0 12px;font-size:22px;font-weight:800;">${top.length ? 'Worth a look first' : 'What we found'}</h2>
${exposureRows}
</td></tr>
<tr><td style="padding:20px 28px 8px;">
<div style="background:#161412;color:#F4F1EA;border-radius:18px;padding:26px;">
<h2 style="margin:0 0 10px;font-size:24px;line-height:1.1;font-weight:800;">${highs ? 'These are exposures. A pentest proves which ones open a door.' : 'The outside view is only the start.'}</h2>
<p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:#C9C3B8;">Verify that you own ${esc(root)} and book a 15-minute scoping call. Our agent swarm then tests it in parallel, every finding is proven and verified by an engineer, and your report arrives on the date agreed at scoping, retest included.</p>
${button(verifyUrl, 'Verify ownership and book scoping')}
</div></td></tr>
<tr><td style="padding:24px 28px 8px;">
<h2 style="margin:0 0 10px;font-size:20px;font-weight:800;">Live hosts</h2>
<div style="background:#FFFFFF;border:2px solid #D9D3C7;border-radius:14px;padding:16px 18px;font-family:${MONO};font-size:13px;line-height:1.9;color:#334055;">${assets || 'No live hosts resolved.'}${more}</div>
${ctNote}
</td></tr>`;

  const text = [
    `Attack surface report for ${root} (${ref})`,
    '',
    `Subdomains: ${c.subdomains} · Live hosts: ${c.liveHosts} · IP addresses: ${c.ipAddresses} · Exposures: ${c.exposures}`,
    '',
    ...(top.length ? top.map((e) => `[${SEV[e.severity][2]}] ${e.title} — ${e.asset}\n  ${e.detail}`) : ['Nothing stood out from the outside.']),
    '',
    `Verify ownership and book scoping: ${verifyUrl}`,
  ].join('\n');

  return { to: opts.email, subject, html: frame(ref, `${c.exposures} exposures found on ${root}.`, inner), text };
}

export function discoveryFailedEmail(opts: { ref: string; email: string; host: string; verifyUrl: string }): OutgoingEmail {
  const inner = `<tr><td style="padding:32px 28px;">
<h1 style="margin:0 0 14px;font-size:32px;line-height:1.05;font-weight:800;">We couldn&rsquo;t finish discovery for ${esc(opts.host)}.</h1>
<p style="margin:0 0 18px;font-size:16px;line-height:1.55;color:#4A453D;">Public DNS didn&rsquo;t return usable answers for this target. Check the spelling, or verify ownership and an engineer will take it from there.</p>
${button(opts.verifyUrl, 'Verify ownership')}
</td></tr>`;
  return {
    to: opts.email,
    subject: `We couldn't finish discovery for ${opts.host}`,
    html: frame(opts.ref, 'Discovery could not complete.', inner),
    text: `We couldn't finish discovery for ${opts.host}. Verify ownership: ${opts.verifyUrl}`,
  };
}

export function approvalRequestEmail(opts: { ref: string; to: string; root: string; requester: string; approveUrl: string }): OutgoingEmail {
  const inner = `<tr><td style="padding:32px 28px;">
<h1 style="margin:0 0 14px;font-size:30px;line-height:1.08;font-weight:800;">Approve security testing for ${esc(opts.root)}?</h1>
<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#4A453D;">${esc(opts.requester)} asked RedZaap to run a penetration test against ${esc(opts.root)}. We send this to the domain&rsquo;s administrative address to confirm the request is authorized.</p>
<p style="margin:0 0 18px;font-size:16px;line-height:1.55;color:#4A453D;">Approve only if you recognise this request. Nothing active runs until scope is agreed on a call.</p>
${button(opts.approveUrl, 'Approve testing')}
<p style="margin:18px 0 0;font-size:13px;color:#6E685E;">Didn&rsquo;t expect this? Ignore it and nothing happens.</p>
</td></tr>`;
  return {
    to: opts.to,
    subject: `Approve security testing for ${opts.root} (${opts.ref})`,
    html: frame(opts.ref, `Confirm a penetration test request for ${opts.root}.`, inner),
    text: `${opts.requester} asked RedZaap to test ${opts.root}. Approve: ${opts.approveUrl}\nIf you didn't expect this, ignore it.`,
  };
}

export function verifiedEmail(opts: { ref: string; email: string; root: string; verifyUrl: string }): OutgoingEmail {
  const scheduling = site.schedulingUrl || opts.verifyUrl;
  const inner = `<tr><td style="padding:32px 28px;">
<h1 style="margin:0 0 14px;font-size:32px;line-height:1.05;font-weight:800;">${esc(opts.root)} is verified.</h1>
<p style="margin:0 0 18px;font-size:16px;line-height:1.55;color:#4A453D;">Next is a 15-minute scoping call to agree targets, exclusions, test accounts and testing windows. Testing starts right after, and your report arrives on the date you agree with your engineer.</p>
${button(scheduling, 'Book the scoping call')}
</td></tr>`;
  return {
    to: opts.email,
    subject: `${opts.root} is verified: book your scoping call`,
    html: frame(opts.ref, 'Ownership verified. Book your scoping call.', inner),
    text: `${opts.root} is verified. Book your scoping call: ${scheduling}`,
  };
}
