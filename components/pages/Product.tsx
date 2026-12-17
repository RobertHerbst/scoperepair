import { S, t, tr, type Lang, type Product as P } from '@/lib/content';
import { CATEGORY_PATHS, url } from '@/lib/routes';
import { Consent, Field, Honeypot, SendError } from '../Forms';
import { Crumbs, Pcard, condL, priceLabel, typeL } from '../Parts';
import { Icon, css } from '../ui';

export function Product({ lang, prod, related, showPrices }: { lang: Lang; prod: P; related: P[]; showPrices: boolean }) {
  const G = S.P.produkt;
  const title = prod.title[lang];
  const back: [string, string] = prod.kind === 'system'
    ? [url('endoskopie-anlagen', lang), tr(S.P['endoskopie-anlagen'].title, lang)]
    : prod.kind === 'other'
      ? [CATEGORY_PATHS.zubehoer[lang], lang === 'de' ? 'Gebrauchtes Endoskopie-Zubehör' : 'Used endoscopy accessories']
      : [url('gebrauchte-endoskope', lang), tr(S.P['gebrauchte-endoskope'].title, lang)];
  const crumbs: [string, string][] = [back];
  if (prod.kind === 'endoscope' && CATEGORY_PATHS[prod.brandSlug]) {
    crumbs.push([CATEGORY_PATHS[prod.brandSlug][lang] + '?typ=' + prod.typeSlug, `${prod.brand} · ${tr(S.typesPlural[prod.type] || S.types[prod.type], lang) || prod.type}`]);
  }
  crumbs.push(['', prod.model]);
  const price = priceLabel(prod, lang, showPrices);
  const imgs = prod.imgs;
  const desc = prod.desc[lang].length ? prod.desc[lang] : [];
  const acc = prod.acc[lang];

  return (
    <div className="wrap" style={css('padding:32px var(--gutter) 64px')}>
      <Crumbs lang={lang} items={crumbs} />
      <div className="pd">
        <div>
          {imgs.length ? (
            <div data-gallery="" tabIndex={0} aria-label={title}>
              <div className="gal-main">
                <div className="gal-track" data-gal-track="">
                  {imgs.map((im, i) => (
                    <figure key={i}><img src={String(im['960'])} data-full={im['1600']} srcSet={`${im['480']} 480w, ${im['960']} 960w, ${im['1600']} 1600w`} sizes="(max-width:1000px) 100vw, 640px" alt={`${title} – ${i + 1}`} {...(i ? { loading: 'lazy' as const } : {})} /><button type="button" className="gal-zoom" data-gal-zoom="" aria-label={tr(G.zoom, lang)} /></figure>
                  ))}
                </div>
                {imgs.length > 1 && (
                  <>
                    <button type="button" className="gal-arrow gal-prev" data-gal-prev="" aria-label={tr(G.prev, lang)}><Icon name="chev-l" /></button>
                    <button type="button" className="gal-arrow gal-next" data-gal-next="" aria-label={tr(G.nextp, lang)}><Icon name="chev-r" /></button>
                    <span className="gal-count" data-gal-count="" />
                  </>
                )}
              </div>
              {imgs.length > 1 && (
                <div className="gal-thumbs">{imgs.map((im, i) => <button key={i} type="button" data-gal-thumb="" aria-label={tr(G.photo_n, lang).replace('{n}', String(i + 1)).replace('{total}', String(imgs.length))}><img src={String(im['480'])} alt="" loading="lazy" /></button>)}</div>
              )}
            </div>
          ) : (
            <div className="gal-main"><div className="ph"><Icon name="image" /><span>{t('no_photo', lang)}</span></div></div>
          )}
        </div>

        <div className="pd-info">
          <p className="overline" style={css('color:var(--ink-muted)')}>{prod.brand} · {typeL(prod.type, lang)}</p>
          <h1>{title}</h1>
          <div className="pd-badges">
            {prod.kind === 'endoscope' && <span className="badge badge-warranty"><Icon name="shield" />{t('warranty_12', lang)}</span>}
            <span className={'badge ' + (prod.cond === 'Generalüberholt' ? 'badge-refurb' : 'badge-used')}><Icon name="check" />{condL(prod.cond, lang)}</span>
          </div>
          <div className="pd-price">{price ? <><strong>{price}</strong><span className="hint">{t('price_note', lang)}</span></> : <strong>{t('price_on_request', lang)}</strong>}</div>
          <div className="pd-ctas" id="anfrage">
            <button type="button" className="btn btn-primary" data-inq-open="" aria-expanded="false" aria-controls="inq">{tr(G.inquiry_t, lang)}</button>
            <form className="inq" id="inq" hidden data-form="" data-success="inq-ok" data-subject={`${tr(G.inquiry_t, lang)}: ${title}`} action="#">
              <div><h2 className="h3">{tr(G.inquiry_t, lang)}: {prod.model}</h2><p className="hint" style={css('margin-top:4px')}>{tr(G.inquiry_s, lang)}</p></div>
              <Field name="firma" label={t('f_company', lang)} req ac="organization" lang={lang} />
              <div className="fgrid">
                <Field name="name" label={t('f_name', lang)} req ac="name" lang={lang} />
                <Field name="telefon" label={t('f_phone', lang)} type="phone" ac="tel" lang={lang} />
              </div>
              <Field name="email" label={t('f_email', lang)} type="email" req ac="email" lang={lang} />
              <label className="check"><input type="checkbox" name="inzahlung" /><span>{tr(G.tradein_cb, lang)}</span></label>
              <Consent lang={lang} />
              <Honeypot />
              <SendError lang={lang} />
              <button className="btn btn-primary" type="submit">{tr(G.send, lang)} <Icon name="arrow" /></button>
            </form>
            <div className="notice notice-ok" id="inq-ok" hidden data-success-box=""><Icon name="check" /><div><b>{tr(G.sent_t, lang)}</b><p>{tr(G.sent_s, lang)}</p></div></div>
            {prod.kind === 'endoscope' && (
              <a className="btn btn-secondary" href={url('reparatur-auftrag', lang, `?hersteller=${encodeURIComponent(prod.brand)}&typ=${encodeURIComponent(prod.type)}&modell=${encodeURIComponent(prod.model)}`)}><Icon name="wrench" /> {tr(G.repair_this, lang)}</a>
            )}
          </div>
        </div>
      </div>

      <div className="pd-lower">
        {desc.length > 0 && (
          <section className="pd-desc" aria-labelledby="desc-h">
            <h2 className="h3" id="desc-h">{tr(G.desc, lang)}</h2>
            <div className="prose" style={css('margin-top:16px')}>
              {desc.map(([tag, txt], i) => tag === 'h2' ? <h3 key={i}>{txt}</h3> : tag === 'h3' ? <h3 key={i} style={css('font-size:19px')}>{txt}</h3> : tag === 'li' ? <p key={i}>• {txt}</p> : <p key={i}>{txt}</p>)}
            </div>
          </section>
        )}

        {acc.length > 0 && (
          <section className="pd-acc" aria-labelledby="acc-h">
            <h2 className="h3" id="acc-h">{tr(G.acc, lang)}</h2>
            <ul className="acc" style={css('padding:0;margin:16px 0 8px')}>{acc.map((a, i) => <li key={i}>{a.img && <img src={String(a.img['480'])} alt="" loading="lazy" />}<b>{a.name}</b>{a.desc && <span>{a.desc}</span>}</li>)}</ul>
            <p className="hint">{tr(G.acc_more, lang)}</p>
          </section>
        )}

        <div className="pd-specs">
          <h2 className="h3" style={css('margin-bottom:8px')}>{tr(G.specs, lang)}</h2>
          <table className="spec">
            <tbody>
              <tr className="grp"><th colSpan={2}>{tr(G.device, lang)}</th></tr>
              <tr><th>{t('f_brand', lang)}</th><td>{prod.brand}</td></tr>
              <tr><th>{t('f_model', lang)}</th><td className="mono">{prod.model}</td></tr>
              <tr><th>{t('f_type', lang)}</th><td>{typeL(prod.type, lang)}</td></tr>
              <tr><th>{tr(S.P['gebrauchte-endoskope'].f_cond, lang)}</th><td>{condL(prod.cond, lang)}</td></tr>
              {prod.specs.length > 0 && <tr className="grp"><th colSpan={2}>{tr(G.specs, lang)}</th></tr>}
              {prod.specs.map((s, i) => {
                const hp = s.hint[lang] ? s.hint[lang].split(' · ') : [];
                const vals = s.vals[lang];
                return (
                  <tr key={i}><th>{s.label[lang]}</th><td>{hp.length && vals.length > 1 && vals.length <= hp.length
                    ? vals.map((v, k) => <span className="sv" key={k}><small>{hp[k]}</small>{v}</span>)
                    : vals.join(' · ')}</td></tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {related.length > 0 && (
        <section style={css('margin-top:72px')} aria-labelledby="rel-h">
          <div className="sec-head" style={css('margin-bottom:24px')}><div><h2 className="h2" id="rel-h">{tr(G.related, lang)}</h2></div><a className="link-arrow" href={back[0]}>{back[1]} <Icon name="arrow" /></a></div>
          <div className="grid3">{related.map((r) => <Pcard key={r.slug} x={r} lang={lang} showPrices={showPrices} />)}</div>
        </section>
      )}
    </div>
  );
}
