import { NextResponse, after } from 'next/server';
import { leadInput, firstError } from '@/lib/validation';
import { db } from '@/lib/db';
import { allow, clientIp } from '@/lib/rate-limit';
import { notifyTeam, sendEmail, esc } from '@/lib/email';
import { site } from '@/lib/config';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const ip = clientIp(req.headers);
  if (!allow(`lead:${ip ?? 'unknown'}`, 8, 10 * 60_000)) {
    return NextResponse.json({ error: 'Too many requests. Wait a few minutes and try again.' }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  if (body && typeof body === 'object' && (body as { website?: string }).website) {
    return NextResponse.json({ ok: true });
  }
  const parsed = leadInput.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstError(parsed.error) }, { status: 400 });
  const lead = parsed.data;

  try {
    await db().createLead({
      kind: lead.kind,
      name: lead.name,
      email: lead.email,
      company: lead.company || null,
      message: lead.message || null,
    });
  } catch (err) {
    console.error('[redzaap] lead save failed', err);
    return NextResponse.json({ error: 'Something went wrong on our side. Try again in a minute.' }, { status: 500 });
  }

  after(async () => {
    await notifyTeam(lead.kind === 'contact' ? `Contact: ${lead.name}` : `Sample report request: ${lead.name}`, {
      Name: lead.name,
      Email: lead.email,
      Company: lead.company,
      Message: lead.message,
    });
    if (lead.kind === 'sample-report') {
      const url = process.env.SAMPLE_REPORT_URL;
      const line = url
        ? `Here's the sample report: ${url}`
        : 'An engineer will send the sample report to this address shortly.';
      await sendEmail({
        to: lead.email,
        subject: 'Your RedZaap sample report',
        text: `Hi ${lead.name},\n\n${line}\n\nWhen you're ready, submit a target at ${site.url} and get your own attack surface report in ${site.eta.report}.`,
        html: `<div style="font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.55;color:#161412"><p>Hi ${esc(lead.name)},</p><p>${url ? `Here&rsquo;s the <a href="${esc(url)}" style="color:#D62C1C">sample report</a>.` : esc(line)}</p><p>When you&rsquo;re ready, <a href="${site.url}/#start" style="color:#D62C1C">submit a target</a> and get your own attack surface report in ${esc(site.eta.report)}.</p></div>`,
      });
    }
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
