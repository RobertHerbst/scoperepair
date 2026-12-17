/**
 * Form submissions (contact, callback, product inquiry, wizards) → e-mail via Resend.
 * Env vars (Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY  – API key from resend.com
 *   MAIL_TO         – recipient(s), comma separated
 *   MAIL_FROM       – sender, e.g. "scopeREPAIR Website <website@scoperepair.de>" (domain verified in Resend)
 * Later (CMS): every request is also stored in the database.
 */
export const runtime = 'nodejs';

const MAX_FIELDS = 80;
const MAX_ATTACH_BYTES = 3.6 * 1024 * 1024;

type Field = { label: string; value: string };
const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const json = (body: unknown, status = 200) => Response.json(body, { status });

export async function POST(req: Request) {
  const key = process.env.RESEND_API_KEY, to = process.env.MAIL_TO;
  if (!key || !to) return json({ ok: false, error: 'not_configured' }, 500);

  let body: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  try { body = await req.json(); } catch { body = null; }
  if (!body || !Array.isArray(body.fields)) return json({ ok: false, error: 'bad_request' }, 400);
  if (body.website) return json({ ok: true }); // honeypot

  const fields: Field[] = body.fields.slice(0, MAX_FIELDS)
    .filter((f: Field) => f && f.label && f.value != null && String(f.value).trim() !== '')
    .map((f: Field) => ({ label: String(f.label).slice(0, 120), value: String(f.value).slice(0, 4000) }));
  const title = String(body.title || 'Anfrage').slice(0, 140);
  const page = String(body.page || '').slice(0, 300);
  const lang = String(body.lang || '').slice(0, 5);
  const replyTo = String(body.email || '').trim();

  let size = 0;
  const files = Array.isArray(body.files) ? body.files : [];
  const attachments = files.filter((f: { data?: string; name?: string }) => {
    if (!f || !f.data || !f.name) return false;
    size += f.data.length * 0.75;
    return size <= MAX_ATTACH_BYTES;
  }).slice(0, 10).map((f: { data: string; name: string }) => ({ filename: String(f.name).slice(0, 120), content: String(f.data) }));
  const skipped = files.length - attachments.length + (Number(body.filesSkipped) || 0);

  const rows = fields.map((f) => `<tr><th align="left" valign="top" style="padding:6px 16px 6px 0;color:#264152;font-weight:500;white-space:nowrap">${esc(f.label)}</th><td style="padding:6px 0;color:#193854">${esc(f.value).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#193854">
<p style="margin:0 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#0d6a9a">scopeREPAIR · Website</p>
<h2 style="margin:0 0 16px;font-size:22px">${esc(title)}</h2>
<table cellspacing="0" cellpadding="0" style="border-collapse:collapse">${rows}</table>
${attachments.length ? `<p style="margin-top:16px;color:#264152">Fotos im Anhang: ${attachments.length}</p>` : ''}
${skipped > 0 ? `<p style="color:#264152">Nicht angehängt (zu groß oder Format): ${skipped}</p>` : ''}
<p style="margin-top:24px;font-size:12px;color:#5b6f7f">Seite: ${esc(page)} · Sprache: ${esc(lang)}</p></div>`;
  const text = fields.map((f) => `${f.label}: ${f.value}`).join('\n') + `\n\nSeite: ${page} · Sprache: ${lang}`;

  const payload: Record<string, unknown> = {
    from: process.env.MAIL_FROM || 'scopeREPAIR Website <onboarding@resend.dev>',
    to: to.split(',').map((s) => s.trim()).filter(Boolean),
    subject: `[Website] ${title}`,
    html, text,
  };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo)) payload.reply_to = replyTo;
  if (attachments.length) payload.attachments = attachments;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) return json({ ok: false, error: 'resend', detail: out && out.message }, 502);
    return json({ ok: true, id: out.id });
  } catch {
    return json({ ok: false, error: 'network' }, 502);
  }
}
