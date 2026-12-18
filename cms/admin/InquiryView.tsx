import type { Payload } from 'payload';
import { INQUIRY_TYPES } from '@/cms/collections/Inquiries';

/* Read-only view of an inquiry (what the visitor sent). Status and note stay editable in the sidebar. */
type Data = {
  id?: number | string; type?: string; subject?: string; lang?: string; page?: string; mailed?: boolean;
  name?: string; company?: string; email?: string; phone?: string; createdAt?: string;
  fields?: { label?: string; value?: string; key?: string | null }[]; files?: (number | string | { id: number | string })[];
  filesSkipped?: number | null; filesError?: string | null;
};
type FileDoc = { id: number | string; url?: string; filename?: string; mimeType?: string; filesize?: number };

const T = {
  de: { request: 'Anfrage', received: 'Eingegangen', page: 'Gesendet von', lang: 'Sprache', mail: 'E-Mail-Benachrichtigung', mailOk: 'zugestellt', mailNo: 'nicht zugestellt',
    contact: 'Kontakt', name: 'Name', company: 'Firma', email: 'E-Mail', phone: 'Telefon', write: 'E-Mail schreiben', call: 'Anrufen',
    form: 'Angaben aus dem Formular', photos: 'Fotos', noPhotos: 'Keine Fotos angehängt.', open: 'Öffnen',
    skipped: (n: number) => `${n} ${n === 1 ? 'Foto konnte' : 'Fotos konnten'} nicht angehängt werden (Format oder Größe).`, failed: 'Fotos konnten nicht gespeichert werden:' },
  ru: { request: 'Заявка', received: 'Получена', page: 'Отправлена со страницы', lang: 'Язык', mail: 'Письмо о заявке', mailOk: 'доставлено', mailNo: 'не ушло',
    contact: 'Контакт', name: 'Имя', company: 'Фирма', email: 'E-mail', phone: 'Телефон', write: 'Написать', call: 'Позвонить',
    form: 'Данные из формы', photos: 'Фото', noPhotos: 'Фото не прикреплены.', open: 'Открыть',
    skipped: (n: number) => `${n} фото не удалось прикрепить (формат или размер).`, failed: 'Фото не удалось сохранить:' },
};

export async function InquiryView({ data, payload, i18n }: { data: Data; payload: Payload; i18n: { language: string } }) {
  const lang = i18n.language === 'ru' ? 'ru' : 'de';
  const t = T[lang];
  const loc = lang === 'ru' ? 'ru-RU' : 'de-DE';
  const ids = (data.files || []).map((f) => (typeof f === 'object' ? f.id : f));
  const files: FileDoc[] = ids.length
    ? ((await payload.find({ collection: 'inquiry-files', where: { id: { in: ids } }, depth: 0, limit: 20, overrideAccess: true })).docs as unknown as FileDoc[])
    : [];
  const typeLabel = INQUIRY_TYPES.find((x) => x.value === data.type)?.label[lang] ?? data.type;
  const created = data.createdAt ? new Date(data.createdAt) : null;
  let pagePath = data.page || '';
  try { pagePath = new URL(pagePath).pathname; } catch { /* keep as is */ }

  // The contact block above already shows these form fields
  const CONTACT_KEYS = ['vorname', 'nachname', 'name', 'cb_name', 'email', 'cb_email', 'telefon', 'cb_telefon', 'firma'];
  const same = (a?: string | null, b?: string | null) => Boolean(a && b && a.trim().toLowerCase() === b.trim().toLowerCase());
  const rows = (data.fields || []).filter((f) => f.label && f.value && (f.key
    ? !CONTACT_KEYS.includes(f.key)
    : !(same(f.value, data.email) || same(f.value, data.phone) || same(f.value, data.company) || same(f.value, data.name))));

  return (
    <div className="sr-inq">
      <section className="sr-inq__card">
        <div className="sr-inq__head">
          <span className="sr-badge">{typeLabel}</span>
          <h2 className="sr-inq__subject">{data.subject}</h2>
        </div>
        <dl className="sr-inq__meta">
          {created && <div><dt>{t.received}</dt><dd>{created.toLocaleString(loc, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' })}</dd></div>}
          {pagePath && <div><dt>{t.page}</dt><dd>{data.page ? <a href={data.page} target="_blank" rel="noreferrer">{pagePath} ↗</a> : pagePath}</dd></div>}
          {data.lang && <div><dt>{t.lang}</dt><dd>{data.lang.toUpperCase()}</dd></div>}
          <div><dt>{t.mail}</dt><dd className={data.mailed ? '' : 'is-warn'}>{data.mailed ? t.mailOk : t.mailNo}</dd></div>
        </dl>
      </section>

      <section className="sr-inq__card">
        <h3 className="sr-inq__title">{t.contact}</h3>
        <dl className="sr-inq__contact">
          <div><dt>{t.name}</dt><dd>{data.name || '—'}</dd></div>
          <div><dt>{t.company}</dt><dd>{data.company || '—'}</dd></div>
          <div><dt>{t.email}</dt><dd>{data.email ? <a href={`mailto:${data.email}`}>{data.email}</a> : '—'}</dd></div>
          <div><dt>{t.phone}</dt><dd>{data.phone ? <a href={`tel:${data.phone.replace(/[^\d+]/g, '')}`}>{data.phone}</a> : '—'}</dd></div>
        </dl>
        {(data.email || data.phone) && (
          <div className="sr-inq__actions">
            {data.email && <a className="sr-btn sr-btn--primary" href={`mailto:${data.email}?subject=${encodeURIComponent('Re: ' + (data.subject || ''))}`}>{t.write}</a>}
            {data.phone && <a className="sr-btn sr-btn--outline" href={`tel:${data.phone.replace(/[^\d+]/g, '')}`}>{t.call}</a>}
          </div>
        )}
      </section>

      {rows.length > 0 && (
        <section className="sr-inq__card">
          <h3 className="sr-inq__title">{t.form}</h3>
          <dl className="sr-inq__rows">
            {rows.map((f, i) => (<div key={i}><dt>{f.label}</dt><dd>{f.value}</dd></div>))}
          </dl>
        </section>
      )}

      <section className="sr-inq__card">
        <h3 className="sr-inq__title">{t.photos}{files.length ? ` · ${files.length}` : ''}</h3>
        {files.length ? (
          <ul className="sr-inq__photos">
            {files.map((f) => {
              const isImg = f.mimeType && /^image\/(jpeg|png|webp|gif)/.test(f.mimeType);
              return (
                <li key={f.id}>
                  <a href={f.url} target="_blank" rel="noreferrer" title={f.filename}>
                    {isImg ? <img src={f.url} alt={f.filename || ''} loading="lazy" /> : <span className="sr-inq__file">{(f.filename || '').split('.').pop()?.toUpperCase()}</span>}
                    <span className="sr-inq__fname">{f.filename}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        ) : <p className="sr-empty">{t.noPhotos}</p>}
        {Boolean(data.filesSkipped) && <p className="sr-inq__warn">{t.skipped(Number(data.filesSkipped))}</p>}
        {data.filesError && <p className="sr-inq__warn">{t.failed} {data.filesError}</p>}
      </section>
    </div>
  );
}
