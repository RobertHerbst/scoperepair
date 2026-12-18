/**
 * Form submissions (contact, callback, product inquiry, wizards):
 * 1. saved in the CMS (collection "inquiries", photos in "inquiry-files"),
 * 2. e-mailed via Resend (RESEND_API_KEY, MAIL_TO, optional MAIL_FROM).
 * The visitor sees success if at least one of the two worked.
 */
import { payloadClient } from '@/lib/cms';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_FIELDS = 80;
const MAX_ATTACH_BYTES = 3.6 * 1024 * 1024;
const KINDS = ['repair', 'loaner', 'buy', 'product', 'contact', 'callback'];

type Field = { label: string; value: string; name?: string };
type File = { name: string; data: string; type?: string };
const MIME: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heic: 'image/heic', heif: 'image/heif' };
const mimeOf = (f: File) => (f.type && /^image\//.test(f.type) ? f.type : MIME[(f.name.split('.').pop() || '').toLowerCase()] || 'image/jpeg');
const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const json = (body: unknown, status = 200) => Response.json(body, { status });

async function save(d: { kind: string; title: string; page: string; lang: string; email: string; fields: Field[]; files: File[]; skipped: number }) {
  const payload = await payloadClient();
  const by = (...names: string[]) => d.fields.find((f) => f.name && names.includes(f.name))?.value || '';
  const name = [by('vorname'), by('nachname')].filter(Boolean).join(' ') || by('name', 'cb_name');
  const fileIds: number[] = [];
  const errors: string[] = [];
  for (const f of d.files) {
    try {
      const buf = Buffer.from(f.data, 'base64');
      const doc = await payload.create({ collection: 'inquiry-files', data: {}, file: { data: buf, mimetype: mimeOf(f), name: f.name, size: buf.length }, overrideAccess: true });
      fileIds.push(doc.id as number);
    } catch (e) {
      console.error('inquiry file', e);
      errors.push(`${f.name}: ${e instanceof Error ? e.message : String(e)}`.slice(0, 200));
    }
  }
  const doc = await payload.create({
    collection: 'inquiries', overrideAccess: true, context: { disableRevalidate: true },
    data: {
      status: 'new', type: (KINDS.includes(d.kind) ? d.kind : 'other') as never, subject: d.title, lang: d.lang, page: d.page,
      name, company: by('firma'), email: d.email || by('email') || undefined, phone: by('telefon', 'cb_telefon'),
      fields: d.fields.map((f) => ({ label: f.label, value: f.value, key: f.name })), files: fileIds, mailed: false,
      filesSkipped: d.skipped || null, filesError: errors.length ? errors.join(' · ').slice(0, 500) : null,
    },
  });
  return doc.id;
}

async function mail(d: { title: string; page: string; lang: string; replyTo: string; fields: Field[]; files: File[]; skipped: number; id?: number | string | null }) {
  const key = process.env.RESEND_API_KEY, to = process.env.MAIL_TO;
  if (!key || !to) return false;
  const rows = d.fields.map((f) => `<tr><th align="left" valign="top" style="padding:6px 16px 6px 0;color:#264152;font-weight:500;white-space:nowrap">${esc(f.label)}</th><td style="padding:6px 0;color:#193854">${esc(f.value).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const site = (process.env.NEXT_PUBLIC_SERVER_URL || '').replace(/\/$/, '');
  const link = d.id && site ? `<p style="margin-top:16px"><a href="${site}/admin/collections/inquiries/${d.id}">Im CMS öffnen</a></p>` : '';
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#193854">
<p style="margin:0 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#0d6a9a">scopeREPAIR · Website</p>
<h2 style="margin:0 0 16px;font-size:22px">${esc(d.title)}</h2>
<table cellspacing="0" cellpadding="0" style="border-collapse:collapse">${rows}</table>
${d.files.length ? `<p style="margin-top:16px;color:#264152">Fotos im Anhang: ${d.files.length}</p>` : ''}
${d.skipped > 0 ? `<p style="color:#264152">Nicht angehängt (zu groß oder Format): ${d.skipped}</p>` : ''}${link}
<p style="margin-top:24px;font-size:12px;color:#5b6f7f">Seite: ${esc(d.page)} · Sprache: ${esc(d.lang)}</p></div>`;
  const text = d.fields.map((f) => `${f.label}: ${f.value}`).join('\n') + `\n\nSeite: ${d.page} · Sprache: ${d.lang}`;
  const body: Record<string, unknown> = {
    from: process.env.MAIL_FROM || 'scopeREPAIR Website <onboarding@resend.dev>',
    to: to.split(',').map((s) => s.trim()).filter(Boolean),
    subject: `[Website] ${d.title}`, html, text,
  };
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.replyTo)) body.reply_to = d.replyTo;
  if (d.files.length) body.attachments = d.files.map((f) => ({ filename: f.name, content: f.data }));
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) console.error('resend', r.status, await r.text().catch(() => ''));
    return r.ok;
  } catch (e) {
    console.error('resend', e);
    return false;
  }
}

export async function POST(req: Request) {
  let body: any; // eslint-disable-line @typescript-eslint/no-explicit-any
  try { body = await req.json(); } catch { body = null; }
  if (!body || !Array.isArray(body.fields)) return json({ ok: false, error: 'bad_request' }, 400);
  if (body.website) return json({ ok: true }); // honeypot

  const fields: Field[] = body.fields.slice(0, MAX_FIELDS)
    .filter((f: Field) => f && f.label && f.value != null && String(f.value).trim() !== '')
    .map((f: Field) => ({ label: String(f.label).slice(0, 120), value: String(f.value).slice(0, 4000), name: f.name ? String(f.name).slice(0, 60) : undefined }));
  const title = String(body.title || 'Anfrage').slice(0, 140);
  const page = String(body.page || '').slice(0, 300);
  const lang = String(body.lang || '').slice(0, 5);
  const email = String(body.email || '').trim().slice(0, 200);
  const kind = String(body.kind || '');

  let size = 0;
  const raw = Array.isArray(body.files) ? body.files : [];
  const files: File[] = raw.filter((f: Partial<File>) => {
    if (!f || !f.data || !f.name) return false;
    size += f.data.length * 0.75;
    return size <= MAX_ATTACH_BYTES;
  }).slice(0, 10).map((f: File) => ({ name: String(f.name).slice(0, 120), data: String(f.data), type: f.type ? String(f.type).slice(0, 40) : undefined }));
  const skipped = raw.length - files.length + (Number(body.filesSkipped) || 0);

  let id: number | string | null = null;
  try { id = await save({ kind, title, page, lang, email, fields, files, skipped }); } catch (e) { console.error('save inquiry', e); }
  const mailed = await mail({ title, page, lang, replyTo: email, fields, files, skipped, id });
  if (id && mailed) {
    try { await (await payloadClient()).update({ collection: 'inquiries', id, data: { mailed: true }, overrideAccess: true, context: { disableRevalidate: true } }); } catch { /* not critical */ }
  }
  if (!id && !mailed) return json({ ok: false, error: 'not_delivered' }, 502);
  return json({ ok: true });
}
