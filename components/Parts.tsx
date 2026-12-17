import { Fragment, type ReactNode } from 'react';
import { S, company, img, t, tr, fmtEur, type Lang, type Product } from '@/lib/content';
import { purl, url } from '@/lib/routes';
import { Icon, css } from './ui';

export const typeL = (type: string, lang: Lang) => tr(S.types[type], lang) || type;
export const condL = (cond: string, lang: Lang) => tr(S.conditions[cond], lang) || cond;

export function priceLabel(p: Product, lang: Lang, showPrices: boolean): string | null {
  return showPrices && p.price ? fmtEur(p.price, lang) : null;
}

export function Pcard({ x, lang, showPrices = true }: { x: Product; lang: Lang; showPrices?: boolean }) {
  const im = x.imgs[0];
  const price = priceLabel(x, lang, showPrices);
  const title = x.title[lang];
  return (
    <article className="pcard" data-p="" data-brand={x.brandSlug} data-type={x.typeSlug} data-cond={x.condSlug} data-model={x.model.toLowerCase()} data-photo={im ? 1 : 0}>
      <div className="pcard-media">
        {im ? (
          <img src={String(im['480'])} srcSet={`${im['480']} 480w, ${im['960']} 960w`} sizes="(max-width:640px) 100vw, (max-width:1100px) 50vw, 400px" alt={title} loading="lazy" decoding="async" />
        ) : (
          <div className="ph"><Icon name="image" /><span>{t('no_photo', lang)}</span></div>
        )}
        <div className="pcard-badges">
          {x.kind === 'endoscope' && <span className="badge badge-warranty"><Icon name="shield" />{t('warranty_12', lang)}</span>}
          <span className={'badge ' + (x.cond === 'Generalüberholt' ? 'badge-refurb' : 'badge-used')}><Icon name="check" />{condL(x.cond, lang)}</span>
        </div>
      </div>
      <div className="pcard-body">
        <span className="overline" style={css('color:var(--ink-muted)')}>{x.brand} · {typeL(x.type, lang)}</span>
        <h3><a href={purl(x, lang)}>{x.model}</a></h3>
        {(x.dia || x.channel) && (
          <span className="pcard-facts">{x.dia && <>Ø {x.dia}</>}{x.dia && x.channel && ' · '}{x.channel && <>{tr(S.specLabels['Arbeitskanal'], lang)} {x.channel}</>}</span>
        )}
        <div className="pcard-foot">
          {price ? <span className="pcard-price">{price}<small>{t('price_note', lang)}</small></span> : <span className="pcard-price">{t('price_on_request', lang)}</span>}
          <a className="btn btn-secondary btn-s" href={purl(x, lang) + '#anfrage'}>{t('cta_inquire', lang)}</a>
        </div>
      </div>
    </article>
  );
}

export function FaqSection({ items, lang, alt = false }: { items: [string, string][]; lang: Lang; alt?: boolean }) {
  return (
    <section className={'sec' + (alt ? ' sec-alt' : '')} aria-labelledby="faq-h">
      <div className="wrap faq-grid">
        <div className="faq-side rvl">
          <p className="overline">FAQ</p>
          <h2 className="h2" id="faq-h">{t('faq', lang)}</h2>
          <p className="muted" style={css('font-size:17px;line-height:26px')}>{t('faq_more', lang)} <a href={company.phone_href} style={css('font-weight:600')}>{company.phone}</a></p>
        </div>
        <div className="faq rvl" data-faq="">
          {items.map(([q, a], i) => (
            <details key={i} open={i === 0}><summary>{q}</summary><div className="faq-a"><p>{a}</p></div></details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Phero({ o, h1, lead, banner = '', crumbs = [], actions, facts, lang }: {
  o?: string; h1: string; lead?: string; banner?: string; crumbs?: [string, string][]; actions?: ReactNode; facts?: [string, unknown, unknown][]; lang: Lang;
}) {
  const b = banner ? img(banner) : undefined;
  return (
    <section className="phero">
      {b && <div className="phero-img" style={{ backgroundImage: `url(${b['1600']})` }} role="presentation" />}
      <div className="wrap">
        <div className="phero-in">
          <ol className="crumbs" aria-label={t('breadcrumb', lang)}>
            <li><a href={url('index', lang)}>{t('home', lang)}</a></li>
            {crumbs.map(([href, l], i) => <li key={i}>{href ? <a href={href}>{l}</a> : <span aria-current="page">{l}</span>}</li>)}
          </ol>
          {o && <p className="overline">{o}</p>}
          <h1>{h1}</h1>
          {lead && <p className="lead">{lead}</p>}
          {actions && <div className="phero-actions">{actions}</div>}
        </div>
        {facts && (
          <div className="facts" style={css('margin:0 0 48px')}>
            {facts.map(([ic, b2, s], i) => <div className="fact" key={i}><Icon name={ic} /><div><b>{tr(b2, lang)}</b><span>{tr(s, lang)}</span></div></div>)}
          </div>
        )}
      </div>
    </section>
  );
}

export function Hours({ lang, sep, colon = false }: { lang: Lang; sep: ReactNode; colon?: boolean }) {
  const h = S.hours as [unknown, string][];
  return <>{h.map(([d, hh], i) => <Fragment key={i}>{tr(d, lang)}{colon ? ': ' : ' '}{colon ? <span className="num">{hh}</span> : hh}{i < h.length - 1 && sep}</Fragment>)}</>;
}

export function ContactBlock({ lang }: { lang: Lang }) {
  const mk = img('team-maik-nissen');
  return (
    <section className="sec sky" aria-labelledby="cb-h">
      <svg viewBox="0 0 1440 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M560 560 C 820 420, 1100 300, 1440 250 L1440 560 Z" fill="#fff" fillOpacity=".28" /><path d="M560 560 C 820 420, 1100 300, 1440 250" fill="none" stroke="#fff" strokeWidth="1.5" strokeOpacity=".95" /></svg>
      <div className={'wrap cblock' + (mk ? ' has-photo' : '')}>
        {mk && <figure className="cblock-photo rvl"><img src={String(mk['960'])} srcSet={`${mk['480']} 480w, ${mk['960']} 960w`} sizes="(max-width:900px) 100vw, 340px" alt={`${company.ceo}, ${tr(company.ceo_role, lang)}`} loading="lazy" /></figure>}
        <div className="rvl">
          <h2 id="cb-h">{tr(S.P.index.contact_h, lang)}</h2>
          <p style={css('margin-top:16px')}><strong style={css('font-size:20px')}>{company.ceo}</strong><span className="muted" style={css('display:block')}>{tr(company.ceo_role, lang)}</span></p>
          <div className="cblock-rows">
            <a href={company.phone_href}><Icon name="phone" />{company.phone}</a>
            <a href={'mailto:' + company.email}><Icon name="mail" />{company.email}</a>
          </div>
          <div className="cblock-hours">{(S.hours as [unknown, string][]).map(([d, h], i) => <Fragment key={i}><span className="muted">{tr(d, lang)}</span><span className="num">{h}</span></Fragment>)}</div>
          <div className="cblock-actions">
            <a className="btn btn-primary" href={url('reparatur-auftrag', lang)}>{t('cta_repair', lang)} <Icon name="arrow" /></a>
            <a className="btn btn-secondary" href={url('kontakt', lang, '?tab=rueckruf')}><Icon name="callback" /> {t('cta_callback', lang)}</a>
          </div>
        </div>
        <div className="cert rvl">
          <img src="/img/QAS-International-GM3329.webp" alt="QAS International – ISO 9001:2015, Zertifikat GM3329" width={180} height={125} loading="lazy" />
          <p>{t('iso_cert', lang)}. {lang === 'de' ? 'Klare Prozesse, regelmäßige Überprüfungen, kontinuierliche Verbesserung.' : 'Clear processes, regular reviews, continuous improvement.'}</p>
        </div>
      </div>
    </section>
  );
}

export function HelpBand({ lang }: { lang: Lang }) {
  return (
    <section className="band" aria-label={tr(S.P.index.band_t, lang)}>
      <div className="wrap band-in">
        <div><span className="segs" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
          <div><h2>{tr(S.P.index.band_t, lang)}</h2><p>{tr(S.P.index.band_s, lang)}</p></div></div>
        <div className="band-actions">
          <span className="band-hours"><Hours lang={lang} sep={<br />} /></span>
          <a className="btn btn-blue" href={company.phone_href}><Icon name="phone" /> {company.phone}</a>
        </div>
      </div>
    </section>
  );
}

export function Steps7({ steps, lang }: { steps: { icon: string; t: unknown; s: unknown; m?: unknown }[]; lang: Lang }) {
  return (
    <ol className="steps7">
      {steps.map((s, i) => (
        <li key={i} className={'rvl' + (i === 3 ? ' is-key' : '')} style={{ transitionDelay: `${i * 60}ms` }}>
          <div className="st-top"><span className="st-ico"><Icon name={s.icon} /><b>{i + 1}</b></span><span className="st-line" /></div>
          <h3>{tr(s.t, lang)}</h3>
          <p>{tr(s.s, lang)}</p>
          {s.m ? <span className="tag"><Icon name="check" />{tr(s.m, lang)}</span> : null}
        </li>
      ))}
    </ol>
  );
}

export function Crumbs({ lang, items }: { lang: Lang; items: [string, string][] }) {
  return (
    <ol className="crumbs" aria-label={t('breadcrumb', lang)}>
      <li><a href={url('index', lang)}>{t('home', lang)}</a></li>
      {items.map(([href, l], i) => <li key={i}>{href ? <a href={href}>{l}</a> : <span aria-current="page">{l}</span>}</li>)}
    </ol>
  );
}
