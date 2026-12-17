import type { CSSProperties, ReactNode } from 'react';
import { S, company, t, tr, type Lang } from '@/lib/content';
import { url } from '@/lib/routes';
import { Icon } from './ui';

const Err = () => <span className="err" role="alert"><Icon name="info" /><span /></span>;
const Req = () => <span className="req" aria-hidden="true">*</span>;
const Opt = ({ lang }: { lang: Lang }) => <> <span className="opt">({t('optional', lang)})</span></>;

type FieldProps = {
  name: string; label: string; type?: string; req?: boolean; hint?: string; ph?: string; cls?: string; ac?: string;
  mono?: boolean; review?: string; lang: Lang; inputStyle?: CSSProperties; inputMode?: 'numeric' | 'decimal'; prefill?: string;
};

export function Field({ name, label, type = 'text', req = false, hint = '', ph = '', cls = '', ac = '', mono = false, review = '', lang, inputStyle, inputMode, prefill }: FieldProps) {
  const common: Record<string, unknown> = {
    id: 'f-' + name, name, placeholder: ph,
    ...(req ? { 'data-req': '', required: true } : {}),
    ...(review ? { 'data-review': review } : {}),
    ...(prefill ? { 'data-prefill': prefill } : {}),
    ...(inputStyle ? { style: inputStyle } : {}),
    ...(inputMode ? { inputMode } : {}),
  };
  const itype = type === 'email' ? 'email' : type === 'phone' ? 'tel' : type === 'zip' ? 'text' : type;
  return (
    <div className={('field ' + cls).trim()} data-field={name}>
      <label className="label" htmlFor={'f-' + name}>{label}{req ? <Req /> : <Opt lang={lang} />}</label>
      {type === 'textarea' ? (
        <textarea className="textarea" rows={4} {...common} />
      ) : (
        <input className={'input' + (mono ? ' mono' : '')} type={itype} {...(ac ? { autoComplete: ac } : {})} {...(['email', 'phone', 'zip'].includes(type) ? { 'data-type': type } : {})} {...common} />
      )}
      {hint && <span className="hint">{hint}</span>}
      <Err />
    </div>
  );
}

export function TileGroup({ name, legend, options, type = 'radio', req = false, cls = '', note = '', lang }: {
  name: string; legend: string; options: [string, string, string?][]; type?: 'radio' | 'checkbox'; req?: boolean; cls?: string; note?: string; lang: Lang;
}) {
  return (
    <fieldset className="fieldset field" data-field={name} {...(req ? { 'data-req-group': '' } : {})}>
      <legend>{legend}{req && <Req />}{note && <> <span className="opt">– {note}</span></>}</legend>
      <div className={('tiles ' + cls).trim()}>
        {options.map(([v, l, s]) => (
          <label className="tile" key={v}><input type={type} name={name} value={v} data-label={l} /><span className="tile-in"><b>{l}</b>{s ? <span>{s}</span> : null}</span></label>
        ))}
      </div>
      <Err />
      {lang ? null : null}
    </fieldset>
  );
}

export function Salutation({ lang, name = 'anrede' }: { lang: Lang; name?: string }) {
  return (
    <fieldset className="fieldset field" data-field={name} data-req-group="">
      <legend>{t('f_salutation', lang)}<Req /></legend>
      <div className="chips">
        {(S.T.sal as unknown[]).map((s, i) => <label className="chip" key={i}><input type="radio" name={name} value={tr(s, lang)} data-review="contact" /><span>{tr(s, lang)}</span></label>)}
      </div>
      <Err />
    </fieldset>
  );
}

export function Photos({ lang, name = 'fotos', label = '', hint = '' }: { lang: Lang; name?: string; label?: string; hint?: string }) {
  return (
    <div className="field" data-field={name}>
      <span className="label">{label || t('f_photos', lang)} <span className="opt">({t('optional', lang)})</span></span>
      <label className="drop" data-drop="">
        <Icon name="camera" />
        <strong>{t('photos_drop', lang)}</strong>
        <span className="hint">{t('photos_hint', lang)}</span>
        <input type="file" name={name} accept="image/*,.heic,.heif" multiple data-photos="" />
      </label>
      <div className="thumbs" data-thumbs="" />
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

export function Consent({ lang }: { lang: Lang }) {
  const link = `<a href="${url('datenschutz', lang)}" target="_blank" rel="noopener">${t('privacy_link', lang)}</a>`;
  return (
    <div className="field" data-field="consent">
      <label className="check"><input type="checkbox" name="consent" data-req="" required /><span dangerouslySetInnerHTML={{ __html: t('consent', lang).replace('{link}', link) }} /></label>
      <Err />
    </div>
  );
}

/** Honeypot against spam bots (the API drops submissions that fill it). */
export function Honeypot() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

export function SendError({ lang }: { lang: Lang }) {
  return (
    <div className="notice notice-err" data-send-error="" hidden role="alert"><Icon name="alert" /><div><b>{t('send_error_title', lang)}</b><p>{t('send_error_text', lang)} <a href={company.phone_href}>{company.phone}</a></p></div></div>
  );
}

export function Calendar({ lang, name = 'datum', label = '' }: { lang: Lang; name?: string; label?: string }) {
  const l = label || t('f_date', lang);
  return (
    <div className="field dp" data-field={name} data-dp="">
      <label className="label" htmlFor={'dp-' + name}>{l} <span className="opt">({t('optional', lang)})</span></label>
      <div className="dp-wrap">
        <button type="button" className="input dp-btn" id={'dp-' + name} aria-haspopup="dialog" aria-expanded="false" data-dp-btn="">
          <Icon name="cal" /><span data-dp-val="" data-ph={t('f_date_ph', lang)}>{t('f_date_ph', lang)}</span><Icon name="chev" cls="chev" />
        </button>
        <div className="dp-pop" role="dialog" aria-label={l} data-dp-pop="" hidden>
          <div className="cal" data-cal="" data-name={name} data-lang={lang}>
            <div className="cal-head"><button type="button" className="cal-nav" data-cal-prev="" aria-label="‹"><Icon name="chev-l" /></button><span data-cal-month="" /><button type="button" className="cal-nav" data-cal-next="" aria-label="›"><Icon name="chev-r" /></button></div>
            <div className="cal-grid" data-cal-grid="" />
          </div>
        </div>
      </div>
      <input type="hidden" name={name} />
    </div>
  );
}

export function Chips({ name, options }: { name: string; options: [string, string][] }) {
  return <div className="chips">{options.map(([v, l]) => <label className="chip" key={v}><input type="radio" name={name} value={v} data-label={l} /><span>{l}</span></label>)}</div>;
}

export function Notice({ icon = 'info', ok = false, showIf, children }: { icon?: string; ok?: boolean; showIf?: string; children: ReactNode }) {
  return <div className={'notice' + (ok ? ' notice-ok' : '')} {...(showIf ? { 'data-show-if': showIf, hidden: true } : {})}><Icon name={icon} /><p>{children}</p></div>;
}

export { Err, Req };
