import { CATEGORIES, S, t, tr, type Lang, type Product  } from '@/lib/content';
import { url } from '@/lib/routes';
import { Crumbs, ContactBlock, FaqSection, Pcard } from '../Parts';
import { Icon, Svg, css } from '../ui';

const slugify = (s: string) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Catalogue of used endoscopes. `cat` = live category page (brand preset, own H1/lead for SEO). */
export function Catalog({ lang, items, cat, showPrices }: { lang: Lang; items: Product[]; cat?: string; showPrices: boolean }) {
  const G = S.P['gebrauchte-endoskope'];
  const c = cat ? CATEGORIES[cat][lang] : null;
  const isAcc = cat === 'zubehoer';
  const h1 = c ? c.h1.charAt(0).toUpperCase() + c.h1.slice(1) : tr(G.h1, lang);
  const crumbs: [string, string][] = c ? [[url('gebrauchte-endoskope', lang), tr(G.title, lang)], ['', h1]] : [['', tr(G.title, lang)]];
  const brand = cat && !isAcc ? cat : '';

  return (
    <>
      <div className="wrap" style={css('padding-top:40px')} data-catalog="" {...(brand ? { 'data-brand': brand } : {})}>
        <Crumbs lang={lang} items={crumbs} />
        <h1 style={css('font-size:clamp(30px,4vw,44px);line-height:1.1;margin-top:12px')}>{h1}</h1>
        <p className="lead" style={css('margin-top:12px;max-width:760px')}>{c ? c.lead : tr(G.lead, lang)}</p>

        {!isAcc && (
          <div className="filters">
            <Svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMid slice" style={css('position:absolute;inset:0;width:100%;height:100%')} html={'<circle cx="1260" cy="520" r="420" fill="none" stroke="#fff" stroke-width="1.5" stroke-opacity=".9"/><circle cx="1260" cy="520" r="470" fill="none" stroke="#fff" stroke-width="1" stroke-opacity=".55"/>'} />
            <div className="filters-in">
              <div className="fgroup"><label className="overline" htmlFor="cat-q">{t('f_model', lang)}</label>
                <div className="search search-s"><Icon name="search" /><input className="input" id="cat-q" type="search" placeholder={tr(G.search_ph, lang)} data-search="" autoComplete="off" /></div></div>
              <div className="fgroup"><span className="overline">{t('f_brand', lang)}</span><div className="chips" role="group" aria-label={t('f_brand', lang)}>
                <button type="button" className="chip-btn" data-filter="brand" data-value="">{tr(G.all, lang)}</button>
                {[['olympus', 'Olympus'], ['pentax', 'Pentax'], ['fujinon', 'Fujinon']].map(([v, l]) => <button key={v} type="button" className="chip-btn" data-filter="brand" data-value={v}>{l} <small /></button>)}
              </div></div>
              <div className="fgroup"><span className="overline">{t('f_type', lang)}</span><div className="chips" role="group" aria-label={t('f_type', lang)}>
                <button type="button" className="chip-btn" data-filter="type" data-value="">{tr(G.all, lang)}</button>
                {['Gastroskop', 'Koloskop', 'Bronchoskop', 'Duodenoskop', 'Zystoskop'].map((ty) => <button key={ty} type="button" className="chip-btn" data-filter="type" data-value={ty.toLowerCase()}>{tr(S.typesPlural[ty], lang)} <small /></button>)}
              </div></div>
              <div className="fgroup"><span className="overline">{tr(G.f_cond, lang)}</span><div className="chips" role="group" aria-label={tr(G.f_cond, lang)}>
                <button type="button" className="chip-btn" data-filter="cond" data-value="">{tr(G.all, lang)}</button>
                {['Generalüberholt', 'Sehr guter Gebrauchtzustand', 'Guter Gebrauchtzustand'].map((cc) => <button key={cc} type="button" className="chip-btn" data-filter="cond" data-value={slugify(cc)}>{tr(S.conditions[cc], lang)} <small /></button>)}
              </div></div>
              <button type="button" className="btn btn-text btn-s" data-reset="" hidden style={css('align-self:flex-start;margin-left:-12px')}><Icon name="x" /> {tr(G.reset, lang)}</button>
            </div>
          </div>
        )}

        <div className="cat-bar">
          <span className="cat-count" data-count="" aria-live="polite" />
          <label style={css('display:flex;align-items:center;gap:10px')}><span className="muted">{tr(G.sort, lang)}</span>
            <select className="select" data-sort="">{(G.sort_opts as [string, unknown][]).map(([v, l]) => <option key={v} value={v}>{tr(l, lang)}</option>)}</select></label>
        </div>
        <div className="grid3" data-grid="">
          {items.map((e) => <Pcard key={e.slug} x={e} lang={lang} showPrices={showPrices} />)}
        </div>
        <div className="empty" data-empty="" hidden>{tr(G.empty, lang)} <button type="button" className="btn btn-text btn-s" data-reset="">{tr(G.reset, lang)}</button></div>
        <div className="more-wrap"><button type="button" className="btn btn-secondary" data-more="" /></div>

        <div className="ribbon" style={css('margin-bottom:24px')}>
          <span className="ribbon-ico"><Icon name="swap" /></span>
          <div><h3>{tr(S.P.index.tradein_t, lang)}</h3><p>{tr(S.P.index.tradein_s, lang)}</p></div>
          <a className="btn btn-primary" href={url('ankauf-anfrage', lang)} style={css('flex:none')}>{tr(S.P.index.tradein_cta, lang)}</a>
        </div>
      </div>

      <section className="sec">
        <div className="wrap split">
          <div className="prose rvl"><h2>{tr(G.quality_h, lang)}</h2>
            <ul className="checks">{(G.quality as unknown[]).map((q, i) => <li key={i}><Icon name="check" /><span>{tr(q, lang)}</span></li>)}<li><Icon name="check" /><span>{t('warranty_12', lang)}</span></li></ul></div>
          <div className="card card-row rvl" style={css('background:var(--blue-25)')}>
            <h3>{tr(S.P['endoskopie-anlagen'].title, lang)}</h3><p>{tr(S.P['endoskopie-anlagen'].lead, lang)}</p>
            <div><a className="btn btn-secondary btn-s" href={url('endoskopie-anlagen', lang)}>{t('cta_more', lang)} <Icon name="arrow" /></a></div>
          </div>
        </div>
      </section>
      <FaqSection items={S.faq.used[lang]} lang={lang} alt />
      <ContactBlock lang={lang} />
    </>
  );
}
