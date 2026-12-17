import { S, co, t, tr, type Lang  } from '@/lib/content';
import { Calendar, Chips, Consent, Err, Field, Honeypot, Notice, Photos, Req, Salutation, SendError, TileGroup } from '../Forms';
import { Hours, Phero } from '../Parts';
import { DevicePicker, DonePanel, ReviewBox, WizardFrame } from '../Wizard';
import { Icon, css } from '../ui';

const L2 = (de: string, en: string) => ({ de, en });

function ContactFields({ lang, phoneReq = true }: { lang: Lang; phoneReq?: boolean }) {
  return (
    <>
      <Salutation lang={lang} />
      <div className="fgrid">
        <Field name="firma" label={t('f_company', lang)} req cls="span2" ac="organization" lang={lang} />
        <Field name="vorname" label={t('f_firstname', lang)} req ac="given-name" lang={lang} />
        <Field name="nachname" label={t('f_lastname', lang)} req ac="family-name" lang={lang} />
        <Field name="email" label={t('f_email', lang)} type="email" req ac="email" lang={lang} />
        <Field name="telefon" label={t('f_phone', lang)} type="phone" req={phoneReq} ac="tel" lang={lang} />
      </div>
    </>
  );
}

function Address({ lang }: { lang: Lang }) {
  return (
    <div className="fgrid-3">
      <Field name="strasse" label={t('f_street', lang)} req ac="street-address" lang={lang} />
      <Field name="plz" label={t('f_zip', lang)} type="zip" req ac="postal-code" lang={lang} />
      <Field name="ort" label={t('f_city', lang)} req ac="address-level2" lang={lang} />
    </div>
  );
}

const contactGroup = (lang: Lang, step: number) => ({
  title: tr(S.P['reparatur-auftrag'].review_contact, lang), step,
  fields: ['firma', 'anrede', 'vorname', 'nachname', 'email', 'telefon'].map((name) => ({ name })),
});

export function WizardRepair({ lang }: { lang: Lang }) {
  const P = S.P['reparatur-auftrag'];
  const rows: [string, string][] = [['@devices', tr(P.review_dev, lang)], ['defekt', tr(P.review_def, lang)], ['fotos', t('f_photos', lang)], ['leihgeraet', tr(P.review_loan, lang)], ['datum', tr(P.review_pick, lang)]];
  return (
    <>
      <WizardFrame id="wz-repair" kind="repair" P={P} rows={rows} sideList={P.side_list} lang={lang}>
        <section className="wz-step" data-step="">
          <DevicePicker lang={lang} types={['Gastroskop', 'Koloskop', 'Bronchoskop', 'Duodenoskop', 'Zystoskop', 'Ultraschallendoskop']} />
        </section>

        <section className="wz-step" data-step="" hidden>
          <TileGroup lang={lang} name="defekt" legend={tr(P.defects_l, lang)} type="checkbox" req note={tr(P.multi, lang)}
            options={(S.defects as [string, unknown, unknown][]).map(([k, l, s]) => [k, tr(l, lang), tr(s, lang)])} />
          <Field name="beschreibung" label={tr(P.desc_l, lang)} type="textarea" ph={tr(P.desc_ph, lang)} lang={lang} />
          <Photos lang={lang} hint={tr(P.photo_tip, lang)} />
        </section>

        <section className="wz-step" data-step="" hidden>
          <TileGroup lang={lang} name="leihgeraet" legend={tr(P.loaner_q, lang)} req
            options={[['ja', tr(P.loaner_yes, lang), tr(P.loaner_yes_s, lang)], ['nein', tr(P.loaner_no, lang), tr(P.loaner_no_s, lang)]]} />
          <Notice ok icon="check" showIf="leihgeraet=ja">{tr(P.loaner_panel, lang)}</Notice>
        </section>

        <section className="wz-step" data-step="" hidden>
          <Address lang={lang} />
          <div style={css('display:flex;gap:32px;flex-wrap:wrap;align-items:flex-start')}>
            <Calendar lang={lang} />
            <div style={css('display:flex;flex-direction:column;gap:16px;min-width:220px;flex:1')}>
              <fieldset className="fieldset field" data-field="zeit"><legend>{t('f_time', lang)} <span className="opt">({t('optional', lang)})</span></legend>
                <Chips name="zeit" options={[['vm', t('morning', lang)], ['nm', t('afternoon', lang)]]} />
              </fieldset>
              <p className="hint">{tr(P.date_hint, lang)}</p>
            </div>
          </div>
          <div className="fgrid">
            <Field name="vor_ort" label={t('f_onsite', lang)} lang={lang} />
            <Field name="hinweis" label={t('f_notes', lang)} lang={lang} />
          </div>
        </section>

        <section className="wz-step" data-step="" hidden>
          <ContactFields lang={lang} />
        </section>

        <section className="wz-step" data-step="" hidden>
          <ReviewBox lang={lang} groups={[
            { title: tr(P.review_dev, lang), step: 0, fields: [{ custom: 'devices' }] },
            { title: tr(P.review_def, lang), step: 1, fields: [{ name: 'defekt' }, { name: 'beschreibung' }, { name: 'fotos', label: t('f_photos', lang) }] },
            { title: tr(P.review_loan, lang), step: 2, fields: [{ name: 'leihgeraet' }] },
            { title: tr(P.review_pick, lang), step: 3, fields: [{ name: 'strasse' }, { name: 'plz' }, { name: 'ort' }, { name: 'datum', label: t('f_date', lang) }, { name: 'zeit', label: t('f_time', lang) }, { name: 'vor_ort', label: t('f_onsite', lang) }, { name: 'hinweis', label: t('f_notes', lang) }] },
            contactGroup(lang, 4),
          ]} />
          <Notice>{tr(P.review_panel, lang)}</Notice>
          <Consent lang={lang} />
          <SendError lang={lang} />
        </section>
      </WizardFrame>
      <DonePanel lang={lang} title={tr(P.done_h, lang)} text={tr(P.done_s, lang)} steps={P.done_steps} />
    </>
  );
}

export function WizardLoaner({ lang }: { lang: Lang }) {
  const P = S.P['leihgeraet-anfragen'];
  const rows: [string, string][] = [['@devices', t('f_model', lang)], ['prozessor', tr(P.proc_l, lang)], ['anlass', tr(P.review_reason, lang)], ['datum', tr(P.from_l, lang)]];
  return (
    <>
      <WizardFrame id="wz-loaner" kind="loaner" P={P} rows={rows} lang={lang}
        sideList={[L2('Kostenlos bei Verfügbarkeit', 'Free of charge subject to availability'), L2('Sie tragen nur die Versandkosten', 'You only pay shipping')]}>
        <section className="wz-step" data-step="">
          <DevicePicker lang={lang} types={['Gastroskop', 'Koloskop', 'Bronchoskop', 'Duodenoskop', 'Zystoskop']} withSerial={false} modelReq={false} withAdd={false} />
          <Field name="prozessor" label={tr(P.proc_l, lang)} ph={tr(P.proc_ph, lang)} inputStyle={css('max-width:420px')} lang={lang} />
        </section>
        <section className="wz-step" data-step="" hidden>
          <TileGroup lang={lang} name="anlass" legend={tr(P.heads[1][0], lang)} req options={(P.reasons as [string, unknown, unknown][]).map(([k, l, s]) => [k, tr(l, lang), tr(s, lang)])} />
          <Notice showIf="anlass=mit">{lang === 'de' ? 'Nach dem Absenden können Sie direkt den Abholauftrag ausfüllen.' : 'After sending, you can fill in the pick-up order straight away.'}</Notice>
          <Calendar lang={lang} />
        </section>
        <section className="wz-step" data-step="" hidden>
          <Address lang={lang} />
          <Field name="hinweis" label={tr(P.note_l, lang)} type="textarea" lang={lang} />
        </section>
        <section className="wz-step" data-step="" hidden>
          <ContactFields lang={lang} />
        </section>
        <section className="wz-step" data-step="" hidden>
          <ReviewBox lang={lang} groups={[
            { title: t('f_model', lang), step: 0, fields: [{ custom: 'devices' }, { name: 'prozessor', label: tr(P.proc_l, lang) }] },
            { title: tr(P.review_reason, lang), step: 1, fields: [{ name: 'anlass' }, { name: 'datum', label: tr(P.from_l, lang) }] },
            { title: tr(P.review_del, lang), step: 2, fields: [{ name: 'strasse' }, { name: 'plz' }, { name: 'ort' }, { name: 'hinweis' }] },
            contactGroup(lang, 3),
          ]} />
          <Consent lang={lang} />
          <SendError lang={lang} />
        </section>
      </WizardFrame>
      <DonePanel lang={lang} title={tr(P.done_h, lang)} text={tr(P.done_s, lang)} />
    </>
  );
}

export function WizardBuy({ lang }: { lang: Lang }) {
  const P = S.P['ankauf-anfrage'];
  const rows: [string, string][] = [['@devices', t('f_model', lang)], ['zustand', tr(P.review_cond, lang)], ['preis', tr(P.price_l, lang)], ['fotos', t('f_photos', lang)]];
  return (
    <>
      <WizardFrame id="wz-buy" kind="buy" P={P} rows={rows} lang={lang}
        sideList={[L2('Auch defekte und unvollständige Geräte', 'Defective and incomplete devices too'), L2('Bei mehreren Geräten: Bewertung vor Ort', 'Several devices: on-site assessment'), L2('Inzahlungnahme möglich', 'Trade-in possible')]}>
        <section className="wz-step" data-step="">
          <DevicePicker lang={lang} types={S.formDeviceTypes} withSerial={false} withQty modelReq={false} />
          <Field name="baujahr" label={tr(P.year_l, lang)} inputMode="numeric" inputStyle={css('max-width:200px')} lang={lang} />
        </section>
        <section className="wz-step" data-step="" hidden>
          <TileGroup lang={lang} name="zustand" legend={tr(P.heads[1][0], lang)} req options={(P.cond as [string, unknown, unknown][]).map(([k, l, s]) => [k, tr(l, lang), tr(s, lang)])} />
          <div data-show-if="zustand=def" hidden><Field name="defekt" label={tr(P.defect_l, lang)} type="textarea" lang={lang} /></div>
          <Field name="zubehoer" label={tr(P.acc_l, lang)} type="textarea" lang={lang} />
        </section>
        <section className="wz-step" data-step="" hidden>
          <div className="field" data-field="preis" style={css('max-width:320px')}>
            <label className="label" htmlFor="f-preis">{tr(P.price_l, lang)}<Req /></label>
            <div className="unit"><input className="input" id="f-preis" name="preis" inputMode="decimal" data-req="" required /><span>€</span></div>
            <span className="hint">{tr(P.price_hint, lang)}</span>
            <Err />
          </div>
          <Photos lang={lang} />
        </section>
        <section className="wz-step" data-step="" hidden>
          <ContactFields lang={lang} phoneReq={false} />
        </section>
        <section className="wz-step" data-step="" hidden>
          <ReviewBox lang={lang} groups={[
            { title: t('f_model', lang), step: 0, fields: [{ custom: 'devices' }, { name: 'baujahr', label: tr(P.year_l, lang) }] },
            { title: tr(P.review_cond, lang), step: 1, fields: [{ name: 'zustand' }, { name: 'defekt' }, { name: 'zubehoer', label: tr(P.acc_l, lang) }] },
            { title: tr(P.review_price, lang), step: 2, fields: [{ name: 'preis', label: tr(P.price_l, lang) }, { name: 'fotos', label: t('f_photos', lang) }] },
            contactGroup(lang, 3),
          ]} />
          <Consent lang={lang} />
          <SendError lang={lang} />
        </section>
      </WizardFrame>
      <DonePanel lang={lang} title={tr(P.done_h, lang)} text={tr(P.done_s, lang)} />
    </>
  );
}

export function Kontakt({ lang }: { lang: Lang }) {
  const p = S.P.kontakt;
  return (
    <>
      <Phero lang={lang} o={tr(p.o, lang)} h1={tr(p.h1, lang)} lead={tr(p.lead, lang)} banner="banner-contact" crumbs={[['', tr(p.title, lang)]]} />
      <section className="sec">
        <div className="wrap contact-grid">
          <div className="cinfo rvl">
            <div className="cinfo-row"><Icon name="pin" /><div><h3>{t('address', lang)}</h3><p>{co().name}<br />{co().street}<br />{co().zip} {co().city}, {tr(co().country, lang)}</p></div></div>
            <div className="cinfo-row"><Icon name="phone" /><div><h3>{t('f_phone', lang)}</h3><a href={co().phone_href}>{co().phone}</a></div></div>
            <div className="cinfo-row"><Icon name="fax" /><div><h3>{t('fax', lang)}</h3><p>{co().fax}</p></div></div>
            <div className="cinfo-row"><Icon name="mail" /><div><h3>{t('f_email', lang)}</h3><a href={'mailto:' + co().email}>{co().email}</a></div></div>
            <div className="cinfo-row"><Icon name="clock" /><div><h3>{t('opening_hours', lang)}</h3><p style={css('font-weight:500;font-size:16px;line-height:26px')}><Hours lang={lang} sep={<br />} colon /></p></div></div>
            <div className="map"><div><Icon name="pin" /><h3 className="h3" style={css('margin-top:8px')}>{tr(p.map_h, lang)}</h3><p>{tr(p.map_consent, lang)}</p><button type="button" className="btn btn-secondary btn-s" data-map={`${co().name}, ${co().street}, ${co().zip} ${co().city}`}>{tr(p.map_btn, lang)}</button></div></div>
          </div>

          <div className="card rvl" style={css('padding:32px')}>
            <div className="tabs" role="tablist" data-tabs="">
              <button type="button" role="tab" id="tab-msg" aria-controls="panel-msg" aria-selected="true" data-tab="nachricht"><Icon name="mail" /> {tr(p.tab_msg, lang)}</button>
              <button type="button" role="tab" id="tab-cb" aria-controls="panel-cb" aria-selected="false" tabIndex={-1} data-tab="rueckruf"><Icon name="callback" /> {tr(p.tab_cb, lang)}</button>
            </div>
            <div className="tabpanel" id="panel-msg" role="tabpanel" aria-labelledby="tab-msg">
              <form id="msg-form" data-kind="contact" data-form="" data-success="msg-ok" action="#" style={css('display:flex;flex-direction:column;gap:20px')}>
                <Salutation lang={lang} />
                <div className="field" data-field="betreff">
                  <label className="label" htmlFor="f-betreff">{t('f_subject', lang)}<Req /></label>
                  <select className="select" id="f-betreff" name="betreff" data-req="" required data-prefill="betreff" defaultValue=""><option value="">—</option>{(S.contactSubjects as [string, unknown][]).map(([v, l]) => <option key={v} value={v}>{tr(l, lang)}</option>)}</select>
                  <Err />
                </div>
                <div className="fgrid">
                  <Field name="firma" label={t('f_company', lang)} req cls="span2" ac="organization" lang={lang} />
                  <Field name="vorname" label={t('f_firstname', lang)} req ac="given-name" lang={lang} />
                  <Field name="nachname" label={t('f_lastname', lang)} req ac="family-name" lang={lang} />
                  <Field name="email" label={t('f_email', lang)} type="email" req ac="email" lang={lang} />
                  <Field name="telefon" label={t('f_phone', lang)} type="phone" ac="tel" lang={lang} />
                </div>
                <Field name="nachricht" label={t('f_message', lang)} type="textarea" req prefill="nachricht" lang={lang} />
                <Consent lang={lang} />
                <Honeypot />
                <SendError lang={lang} />
                <div><button className="btn btn-primary" type="submit">{tr(p.submit, lang)} <Icon name="arrow" /></button></div>
              </form>
              <div className="done" id="msg-ok" hidden data-success-box="" style={css('padding:16px 0')}>
                <div className="done-ico"><Icon name="check" /></div><h2 className="h2" style={css('margin-top:16px')}>{tr(p.done_h, lang)}</h2><p className="lead" style={css('margin-top:8px')}>{tr(p.done_s, lang)}</p>
                <button type="button" className="btn btn-secondary" style={css('margin-top:20px')} data-reopen="msg-form">{t('new_request', lang)}</button>
              </div>
            </div>
            <div className="tabpanel" id="panel-cb" role="tabpanel" aria-labelledby="tab-cb" hidden>
              <form data-kind="callback" data-form="" data-success="cb-ok" data-subject={tr(p.tab_cb, lang)} action="#" style={css('display:flex;flex-direction:column;gap:20px')}>
                <div className="fgrid">
                  <Field name="cb_name" label={t('f_name', lang)} req ac="name" lang={lang} />
                  <Field name="cb_telefon" label={t('f_phone', lang)} type="phone" req ac="tel" lang={lang} />
                </div>
                <fieldset className="fieldset field" data-field="cb_zeit" data-req-group=""><legend>{tr(p.cb_when, lang)}<Req /></legend>
                  <div className="chips"><label className="chip"><input type="radio" name="cb_zeit" value="vm" /><span>{t('morning', lang)}</span></label><label className="chip"><input type="radio" name="cb_zeit" value="nm" /><span>{t('afternoon', lang)}</span></label></div>
                  <span className="hint"><Hours lang={lang} sep=" · " /></span>
                  <Err />
                </fieldset>
                <Field name="cb_thema" label={tr(p.cb_topic, lang)} type="textarea" lang={lang} />
                <Consent lang={lang} />
                <Honeypot />
                <SendError lang={lang} />
                <div><button className="btn btn-primary" type="submit"><Icon name="callback" /> {tr(p.submit_cb, lang)}</button></div>
              </form>
              <div className="done" id="cb-ok" hidden data-success-box="" style={css('padding:16px 0')}>
                <div className="done-ico"><Icon name="check" /></div><h2 className="h2" style={css('margin-top:16px')}>{tr(p.done_cb_h, lang)}</h2><p className="lead" style={css('margin-top:8px')}>{tr(p.done_cb_s, lang)}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
