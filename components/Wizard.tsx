import { Fragment, type ReactNode } from 'react';
import { S, co, t, tr, type Lang  } from '@/lib/content';
import { url } from '@/lib/routes';
import { Honeypot } from './Forms';
import { Icon, css } from './ui';

/* Wizard frame: header, stepper, card with steps (children), side summary, footer. */
export function WizardFrame({ id, kind, P, rows, sideList, lang, children }: {
  id: string; kind: string; P: any; rows: [string, string][]; sideList?: unknown[]; lang: Lang; children: ReactNode; // eslint-disable-line @typescript-eslint/no-explicit-any
}) {
  const heads = JSON.stringify((P.heads as [unknown, unknown][]).map(([a, b]) => [tr(a, lang), tr(b, lang)]));
  return (
    <div className="wrap wz-page" data-wz="">
      <ol className="crumbs" aria-label={t('breadcrumb', lang)}><li><a href={url('index', lang)}>{t('home', lang)}</a></li><li><span aria-current="page">{tr(P.title, lang)}</span></li></ol>
      <h1 style={css('margin-top:12px')}>{tr(P.h1, lang)}</h1>
      <p className="lead">{tr(P.lead, lang)}</p>
      <nav aria-label={t('progress', lang)}><ol className="stepper">{(P.steps as unknown[]).map((s, i) => <li key={i}><i /><span>{tr(s, lang)}</span></li>)}</ol>
        <div className="stepper-m"><span data-step-m="" /></div></nav>
      <div className="wz">
        <form className="wz-card" id={id} data-kind={kind} data-wizard="" data-success="done" data-heads={heads} action="#" method="post">
          <p className="overline" data-step-no="" />
          <h2 data-step-head="" />
          <p className="sub" data-step-sub="" />
          {children}
          <Honeypot />
          <div className="wz-foot">
            <button type="button" className="btn btn-secondary" data-back=""><Icon name="chev-l" /> {t('back', lang)}</button>
            <span className="grow" />
            <button type="button" className="btn btn-primary" data-next="">{t('next', lang)} <Icon name="chev-r" /></button>
            <button type="submit" className="btn btn-primary" data-submit="" hidden>{tr(P.submit, lang)} <Icon name="arrow" /></button>
          </div>
        </form>
        <div className="wz-side">
          <aside className="summary" aria-label={t('summary', lang)} data-summary="">
            <div className="summary-head" data-sum-toggle="" aria-expanded="false"><h3>{P.side_t ? tr(P.side_t, lang) : t('summary', lang)}</h3><span className="sum-toggle btn btn-text btn-s"><Icon name="chev" /></span></div>
            <dl>{rows.map(([k, l]) => <Fragment key={k}><dt>{l}</dt><dd data-sum={k}>–</dd></Fragment>)}</dl>
            {sideList && sideList.length > 0 && <ul>{sideList.map((l, i) => <li key={i}><Icon name="check" />{tr(l, lang)}</li>)}</ul>}
          </aside>
        </div>
      </div>
    </div>
  );
}

export function DonePanel({ title, text, steps, lang }: { title: string; text: string; steps?: [unknown, unknown][]; lang: Lang }) {
  return (
    <div className="wrap wz-page" id="done" hidden data-success-box="">
      <div className="done">
        <div className="done-ico"><Icon name="check" /></div>
        <h1>{title}</h1>
        <p className="lead">{text}</p>
        {steps && (
          <>
            <h2 className="h3" style={css('margin:40px 0 8px')}>{tr(S.P['reparatur-auftrag'].done_next, lang)}</h2>
            <div>{steps.map(([h, s], i) => <div className="next-li" key={i}><span className="n">{i + 1}</span><div><strong style={css('display:block;font-size:17px')}>{tr(h, lang)}</strong><span className="muted">{tr(s, lang)}</span></div></div>)}</div>
          </>
        )}
        <div className="notice" style={css('margin-top:28px')}><Icon name="phone" /><p>{t('faq_more', lang)} <a href={co().phone_href}><b>{co().phone}</b></a></p></div>
        <div className="done-actions">
          <a className="btn btn-primary" href={url('index', lang)}>{t('to_home', lang)}</a>
          <button type="button" className="btn btn-secondary" data-restart="">{t('new_request', lang)}</button>
        </div>
      </div>
    </div>
  );
}

/* device picker: brand tiles → type tiles → model chips (+ free text) → serial */
export function DevicePicker({ types, lang, withSerial = true, withQty = false, modelReq = true, withAdd = true }: {
  types: string[]; lang: Lang; withSerial?: boolean; withQty?: boolean; modelReq?: boolean; withAdd?: boolean;
}) {
  const typeLabel = (ty: string) => tr(S.types[ty] || S.formDeviceTypesTr[ty], lang);
  return (
    <div className="field" data-device="" data-models={JSON.stringify(S.models)} data-not-listed={t('model_not_listed', lang)} data-remove={tr(S.P['reparatur-auftrag'].remove, lang)}
      {...(withQty ? { 'data-qty': '1' } : {})} {...(modelReq ? { 'data-model-req': '1' } : {})} style={css('gap:28px')}>
      <div className="dev-list" data-dev-list="" />
      <fieldset className="fieldset field" data-field="hersteller">
        <legend>{t('f_brand', lang)}<span className="req" aria-hidden="true">*</span></legend>
        <div className="tiles">
          {['Olympus', 'Pentax', 'Fujinon'].map((b) => <label className="tile" key={b}><input type="radio" name="hersteller" value={b} data-label={b} /><span className="tile-in"><b>{b}</b></span></label>)}
          <label className="tile"><input type="radio" name="hersteller" value="Andere" data-label={t('brand_other', lang)} /><span className="tile-in"><b>{t('brand_other', lang)}</b><span>{t('brand_other_sub', lang)}</span></span></label>
        </div>
        <span className="err" role="alert"><Icon name="info" /><span /></span>
      </fieldset>
      <fieldset className="fieldset field" data-field="typ" data-dev-types="" hidden>
        <legend>{t('f_type', lang)}<span className="req" aria-hidden="true">*</span></legend>
        <div className="tiles tiles-s">
          {types.map((ty) => <label className="tile" key={ty}><input type="radio" name="typ" value={ty} data-label={typeLabel(ty)} /><span className="tile-in"><b>{typeLabel(ty)}</b></span></label>)}
        </div>
        <span className="err" role="alert"><Icon name="info" /><span /></span>
      </fieldset>
      <div data-dev-models="" hidden style={css('display:flex;flex-direction:column;gap:20px')}>
        <fieldset className="fieldset field" data-field="modell">
          <legend>{t('f_model', lang)}{modelReq && <span className="req" aria-hidden="true">*</span>}</legend>
          <div className="search" style={css('max-width:320px')}><Icon name="search" /><input className="input" type="search" data-model-filter="" placeholder={t('f_model', lang) + '…'} aria-label={t('f_model', lang)} /></div>
          <div><div className="chips chips-scroll" data-model-chips="" /></div>
          <input type="hidden" name="modell" />
          <div className="field" data-model-free="" hidden style={css('max-width:420px')}>
            <label className="label" htmlFor="f-modell-frei">{t('model_free', lang)}<span className="req" aria-hidden="true">*</span></label>
            <input className="input" id="f-modell-frei" name="modell_frei" placeholder={t('model_free_ph', lang)} />
          </div>
          <span className="err" role="alert"><Icon name="info" /><span /></span>
        </fieldset>
        <div className="fgrid">
          {withSerial && <div className="field"><label className="label" htmlFor="f-sn">{t('f_serial', lang)} <span className="opt">({t('optional', lang)})</span></label><input className="input mono" id="f-sn" name="seriennummer" placeholder="2812345" /><span className="hint">{t('serial_hint', lang)}</span></div>}
          {withQty && <div className="field" style={css('max-width:160px')}><label className="label" htmlFor="f-qty">{tr(S.P['ankauf-anfrage'].qty_l, lang)}</label><input className="input" id="f-qty" name="anzahl" type="number" min={1} defaultValue={1} inputMode="numeric" /></div>}
        </div>
      </div>
      {withAdd && <div><button type="button" className="btn btn-secondary btn-s" data-dev-add=""><Icon name="plus" /> {tr(S.P['reparatur-auftrag'].add_device, lang)}</button></div>}
    </div>
  );
}

/** Review step: groups as JSON for proto.js */
export function ReviewBox({ lang, groups }: { lang: Lang; groups: unknown[] }) {
  return <div className="review" data-review-box="" data-edit={t('edit', lang)} data-groups={JSON.stringify(groups)} />;
}
