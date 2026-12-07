import 'server-only';

export type OutgoingEmail = {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

/**
 * Sends through Resend's HTTP API. Without RESEND_API_KEY the email is
 * printed to the server log, which keeps local development friction-free.
 */
export async function sendEmail(mail: OutgoingEmail): Promise<{ ok: boolean; id?: string; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'RedZaap <reports@redzaap.example>';

  if (!key) {
    console.info(`[redzaap email] to=${String(mail.to)} subject="${mail.subject}"\n${mail.text}`);
    return { ok: true, id: 'logged' };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: Array.isArray(mail.to) ? mail.to : [mail.to],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
        reply_to: mail.replyTo,
      }),
    });
    const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok) {
      console.error('[redzaap email] send failed', res.status, body);
      return { ok: false, error: body.message || `HTTP ${res.status}` };
    }
    return { ok: true, id: body.id };
  } catch (err) {
    console.error('[redzaap email] send error', err);
    return { ok: false, error: (err as Error).message };
  }
}

export async function notifyTeam(subject: string, lines: Record<string, string | number | null | undefined>) {
  const to = process.env.TEAM_EMAIL;
  if (!to) return;
  const rows = Object.entries(lines).filter(([, v]) => v !== undefined && v !== null && v !== '');
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<table style="font-family:Helvetica,Arial,sans-serif;font-size:14px">${rows
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5C564C">${esc(k)}</td><td style="padding:4px 0">${esc(String(v))}</td></tr>`)
    .join('')}</table>`;
  await sendEmail({ to, subject: `[RedZaap] ${subject}`, html, text });
}

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
