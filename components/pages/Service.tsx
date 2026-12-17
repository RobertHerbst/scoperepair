import type { ReactNode } from 'react';
import { S, company, t, tr, type Lang, type Product } from '@/lib/content';
import { url } from '@/lib/routes';
import { ContactBlock, FaqSection, HelpBand, Hours, Pcard, Phero } from '../Parts';
import { Icon, Svg, css } from '../ui';
import { Figures } from './Home';

const Ttl = (p: { title: unknown }, lang: Lang): [string, string][] => [['', tr(p.title, lang)]];

export function Reparatur({ lang }: { lang: Lang }) {
  const p = S.P.reparatur;
  return (
    <>
      <Phero lang={lang} o={tr(p.o, lang)} h1={tr(p.h1, lang)} lead={tr(p.lead, lang)} banner="banner-repair" crumbs={Ttl(p, lang)} facts={p.facts}
        actions={<><a className="btn btn-primary" href={url('reparatur-auftrag', lang)}>{t('cta_repair', lang)} <Icon name="arrow" /></a><a className="btn btn-secondary" href={url('leihgeraete', lang)}><Icon name="swap" /> {t('cta_loaner', lang)}</a></>} />
      <section className="sec">
        <div className="wrap split">
          <div className="prose rvl">
            <h2>{tr(p.intro_h, lang)}</h2>
            {(p.intro as unknown[]).map((para, i) => <p key={i}>{tr(para, lang)}</p>)}
            <ul className="checks" style={css('margin-top:8px')}>
              {['Olympus', 'Pentax', 'Fujinon', 'Storz'].map((b) => <li key={b}><Icon name="check" /><span><b>{b}</b> – {lang === 'de' ? 'flexible Endoskope aller gängigen Typen' : 'flexible endoscopes of all common types'}</span></li>)}
            </ul>
          </div>
          <div className="rvl" style={css('display:flex;flex-direction:column;gap:16px')}>
            <div className="card card-navy card-row">
              <h3>{tr(p.loaner_t, lang)}</h3><p>{tr(p.loaner_s, lang)}</p>
              <div><a className="btn btn-blue btn-s" href={url('leihgeraete', lang)}>{t('cta_more', lang)} <Icon name="arrow" /></a></div>
            </div>
            <div className="card card-row">
              <h3>{tr(p.swap_t, lang)}</h3><p>{tr(p.swap_s, lang)}</p>
              <div><a className="btn btn-secondary btn-s" href={url('gebrauchte-endoskope', lang)}>{t('cta_catalog', lang)} <Icon name="arrow" /></a></div>
            </div>
            <div className="card card-row" style={css('background:var(--blue-25)')}>
              <h3>{tr(S.P.rechner.h1, lang)}</h3><p>{tr(S.P.rechner.lead, lang)}</p>
              <div><a className="btn btn-secondary btn-s" href={url('rechner', lang)}><Icon name="calc" /> {t('cta_calc', lang)}</a></div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec sec-alt" aria-labelledby="tl-h">
        <div className="wrap split split-74">
          <div>
            <div className="sec-head rvl" style={css('margin-bottom:40px')}><div><p className="overline">{tr(S.P.index.process_o, lang)}</p><h2 className="h2" id="tl-h">{tr(p.process_h, lang)}</h2></div></div>
            <ol className="tl">
              {(S.repairSteps as { icon: string; t: unknown; l: unknown; m?: unknown }[]).map((s, i) => (
                <li className="rvl" key={i}><span className="st-ico" style={i === 3 ? css('background:var(--navy-900);border-color:var(--navy-900);color:#fff') : undefined}><Icon name={s.icon} /></span>
                  <div><span className="step-n">{t('step_of', lang, { n: i + 1, total: 7 })}</span><h3>{tr(s.t, lang)}{s.m ? <span className="tag"><Icon name="check" />{tr(s.m, lang)}</span> : null}</h3><p>{tr(s.l, lang)}</p></div></li>
              ))}
            </ol>
          </div>
          <aside className="sticky-card rvl">
            <div className="card card-row">
              <h3>{tr(S.P['reparatur-auftrag'].side_t, lang)}</h3>
              <p>{tr(S.P['reparatur-auftrag'].lead, lang)}</p>
              <a className="btn btn-primary btn-block" href={url('reparatur-auftrag', lang)}>{t('cta_repair', lang)}</a>
            </div>
            <div className="card card-row">
              <h3>{tr(p.call_t, lang)}</h3>
              <a className="hdr-phone" style={css('font-size:20px')} href={company.phone_href}><Icon name="phone" /> {company.phone}</a>
              <p className="hint"><Hours lang={lang} sep={<br />} /></p>
            </div>
          </aside>
        </div>
      </section>
      <FaqSection items={S.faq.repair[lang]} lang={lang} />
      <HelpBand lang={lang} />
    </>
  );
}

function Mini({ lang, how, icons, n }: { lang: Lang; how: [unknown, unknown][]; icons: string[]; n: number }) {
  return <ol className="mini rvl" style={css('--n:' + n)}>{how.map(([h, s], i) => <li key={i}><span className="st-ico"><Icon name={icons[i]} /><b>{i + 1}</b></span><h3>{tr(h, lang)}</h3><p>{tr(s, lang)}</p></li>)}</ol>;
}

function CtaBand({ h, s, children }: { h: string; s: string; children: ReactNode }) {
  return (
    <div className="cta-band card-navy rvl">
      <div><h2 style={css('color:#fff')}>{h}</h2><p style={css('color:var(--ink-inverse-muted)')}>{s}</p></div>
      <div className="actions">{children}</div>
    </div>
  );
}

export function Leihgeraete({ lang }: { lang: Lang }) {
  const p = S.P.leihgeraete;
  return (
    <>
      <Phero lang={lang} o={tr(p.o, lang)} h1={tr(p.h1, lang)} lead={tr(p.lead, lang)} banner="banner-pickup" facts={p.facts}
        crumbs={[[url('reparatur', lang), tr(S.P.reparatur.title, lang)], ['', tr(p.title, lang)]]}
        actions={<><a className="btn btn-primary" href={url('leihgeraet-anfragen', lang)}>{t('cta_loaner', lang)} <Icon name="arrow" /></a><a className="btn btn-secondary" href={url('reparatur-auftrag', lang)}>{t('cta_repair', lang)}</a></>} />
      <section className="sec">
        <div className="wrap">
          <div className="sec-head rvl"><div><p className="overline">{tr(p.o, lang)}</p><h2 className="h2">{tr(p.how_h, lang)}</h2></div></div>
          <Mini lang={lang} how={p.how} icons={['doc', 'box', 'truck', 'swap']} n={4} />
        </div>
      </section>
      <section className="sec-s">
        <div className="wrap">
          <CtaBand h={tr(p.cta_h, lang)} s={tr(p.cta_s, lang)}>
            <a className="btn btn-blue" href={url('leihgeraet-anfragen', lang)}>{t('cta_loaner', lang)} <Icon name="arrow" /></a><a className="btn btn-ghost-inv" href={company.phone_href}><Icon name="phone" /> {company.phone}</a>
          </CtaBand>
        </div>
      </section>
      <FaqSection items={S.faq.loaner[lang]} lang={lang} />
      <HelpBand lang={lang} />
    </>
  );
}

export function Ankauf({ lang }: { lang: Lang }) {
  const p = S.P.ankauf;
  return (
    <>
      <Phero lang={lang} o={tr(p.o, lang)} h1={tr(p.h1, lang)} lead={tr(p.lead, lang)} banner="banner-buy" crumbs={Ttl(p, lang)}
        actions={<><a className="btn btn-primary" href={url('ankauf-anfrage', lang)}>{t('cta_sell', lang)} <Icon name="arrow" /></a><a className="btn btn-secondary" href={company.phone_href}><Icon name="phone" /> {company.phone}</a></>} />
      <section className="sec">
        <div className="wrap">
          <div className="grid3">
            {(p.points as [string, unknown, unknown][]).map(([ic, h, s], i) => (
              <div className="card card-row rvl" key={i} style={{ transitionDelay: `${i * 80}ms` }}><span className="scn-ico"><Icon name={ic} /></span><h3>{tr(h, lang)}</h3><p>{tr(s, lang)}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="sec sec-alt">
        <div className="wrap">
          <div className="sec-head rvl"><div><p className="overline">{tr(p.o, lang)}</p><h2 className="h2">{tr(p.how_h, lang)}</h2></div></div>
          <Mini lang={lang} how={p.how} icons={['camera', 'check-doc', 'truck']} n={3} />
          <div style={css('margin-top:40px')}>
            <CtaBand h={tr(p.cta_h, lang)} s={tr(p.cta_s, lang)}><a className="btn btn-blue" href={url('ankauf-anfrage', lang)}>{t('cta_sell', lang)} <Icon name="arrow" /></a></CtaBand>
          </div>
        </div>
      </section>
      <section className="sec-s">
        <div className="wrap">
          <div className="ribbon rvl" style={css('margin:0')}>
            <span className="ribbon-ico"><Icon name="cart" /></span>
            <div><h3>{tr(p.replace_h, lang)}</h3><p>{tr(p.replace_s, lang)}</p></div>
            <a className="btn btn-primary" href={url('gebrauchte-endoskope', lang)} style={css('flex:none')}>{t('cta_catalog', lang)}</a>
          </div>
        </div>
      </section>
      <FaqSection items={S.faq.buy[lang]} lang={lang} />
      <ContactBlock lang={lang} />
    </>
  );
}

export function Anlagen({ lang, systems, showPrices }: { lang: Lang; systems: Product[]; showPrices: boolean }) {
  const p = S.P['endoskopie-anlagen'];
  const contactHref = url('kontakt', lang, '?betreff=anlage');
  return (
    <>
      <Phero lang={lang} o={tr(p.o, lang)} h1={tr(p.h1, lang)} lead={tr(p.lead, lang)} banner="banner-systems" crumbs={Ttl(p, lang)}
        actions={<><a className="btn btn-primary" href={contactHref}>{tr(p.cta_btn, lang)} <Icon name="arrow" /></a><a className="btn btn-secondary" href="#stock">{tr(p.stock_h, lang)}</a></>} />
      <section className="sec">
        <div className="wrap split">
          <div className="rvl">
            <p className="overline">{tr(p.o, lang)}</p>
            <h2 className="h2" style={css('margin:12px 0 24px')}>{tr(p.parts_h, lang)}</h2>
            <div className="tiles" style={css('grid-template-columns:repeat(auto-fill,minmax(160px,1fr))')}>
              {(p.parts as unknown[]).map((part, i) => <div className="part" key={i}>{tr(part, lang)}</div>)}
            </div>
            <p className="notice" style={css('margin-top:24px')}><Icon name="shield" /><span>{tr(p.warranty, lang)}</span></p>
          </div>
          <div className="rvl">
            <ol className="tl">
              {(p.steps as [unknown, unknown][]).map(([h, s], i) => <li key={i}><span className="st-ico"><Icon name={['users', 'doc', 'truck', 'check-doc', 'wrench'][i]} /></span><div><span className="step-n">{t('step_of', lang, { n: i + 1, total: p.steps.length })}</span><h3>{tr(h, lang)}</h3><p>{tr(s, lang)}</p></div></li>)}
            </ol>
          </div>
        </div>
      </section>
      <section className="sec sec-alt" id="stock" aria-labelledby="stock-h">
        <div className="wrap">
          <div className="sec-head rvl"><div><h2 className="h2" id="stock-h">{tr(p.stock_h, lang)}</h2><p className="lead">{systems.length} · Olympus, Pentax, Fujinon</p></div></div>
          <div className="grid3">{systems.map((s) => <Pcard key={s.slug} x={s} lang={lang} showPrices={showPrices} />)}</div>
        </div>
      </section>
      <section className="sec-s">
        <div className="wrap">
          <CtaBand h={tr(p.cta_h, lang)} s={tr(p.cta_s, lang)}>
            <a className="btn btn-blue" href={contactHref}>{tr(p.cta_btn, lang)} <Icon name="arrow" /></a><a className="btn btn-ghost-inv" href={company.phone_href}><Icon name="phone" /> {company.phone}</a>
          </CtaBand>
        </div>
      </section>
      <FaqSection items={S.faq.systems[lang]} lang={lang} />
    </>
  );
}

export function Rechner({ lang }: { lang: Lang }) {
  const p = S.P.rechner;
  return (
    <>
      <Phero lang={lang} o={tr(p.o, lang)} h1={tr(p.h1, lang)} lead={tr(p.lead, lang)} banner="banner-calc" crumbs={[[url('reparatur', lang), tr(S.P.reparatur.title, lang)], ['', tr(p.title, lang)]]} />
      <section className="sec">
        <div className="wrap">
          <div className="calc" data-calc="" data-pos={tr(p.out_diff_pos, lang)} data-neg={tr(p.out_diff_neg, lang)} data-per={tr(p.per_device, lang)}>
            <div className="card calc-in">
              <h2 className="h3">{tr(p.in_h, lang)}</h2>
              {(p.fields as [string, unknown, unknown, unknown][]).map(([k, l, unit, hint]) => (
                <div className="field" key={k}><label className="label" htmlFor={'c-' + k}>{tr(l, lang)}</label>
                  <div className="unit"><input className="input num" id={'c-' + k} name={k} inputMode="decimal" autoComplete="off" /><span>{tr(unit, lang)}</span></div>
                  {tr(hint, lang) && <span className="hint">{tr(hint, lang)}</span>}</div>
              ))}
              <div><button type="button" className="btn btn-text btn-s" data-calc-reset="">{tr(p.reset, lang)}</button></div>
            </div>
            <div className="calc-out">
              <div className="card card-navy" aria-live="polite">
                <h2 className="h3">{tr(p.out_h, lang)}</h2>
                <p data-calc-empty="" style={css('margin-top:12px')}>{tr(p.out_empty, lang)}</p>
                <div data-calc-res="" hidden>
                  <div className="bars">
                    <div className="bar-row"><header><span>{tr(p.out_a, lang)}</span><span data-out-a="" /></header><div className="bar"><i data-bar-a="" /></div></div>
                    <div className="bar-row"><header><span>{tr(p.out_b, lang)}</span><span data-out-b="" /></header><div className="bar"><i data-bar-b="" /></div></div>
                  </div>
                  <div className="calc-diff"><span data-out-diff-l="" /><b data-out-diff="" /><span data-out-per="" /></div>
                </div>
              </div>
              <div className="card" style={css('margin-top:16px')}>
                <h3 style={css('font-size:17px')}>{tr(p.formula_h, lang)}</h3>
                <ul className="checks" style={css('margin-top:12px')}>{(p.formula as unknown[]).map((f, i) => <li key={i} style={css('font-size:15px;line-height:22px')}><Icon name="info" /><span>{tr(f, lang)}</span></li>)}</ul>
                <a className="btn btn-primary btn-block" style={css('margin-top:20px')} href={url('reparatur-auftrag', lang)}>{tr(p.cta, lang)}</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export function UeberUns({ lang }: { lang: Lang }) {
  const p = S.P['ueber-uns'];
  return (
    <>
      <Phero lang={lang} o={tr(p.o, lang)} h1={tr(p.h1, lang)} lead={tr(p.lead, lang)} banner="banner-about" crumbs={Ttl(p, lang)} />
      <section className="sec">
        <div className="wrap split">
          <div className="prose rvl">
            {(p.story as unknown[]).map((s, i) => <p key={i}>{tr(s, lang)}</p>)}
            <h2 style={css('margin-top:16px')}>{tr(p.mission_h, lang)}</h2>
            <p>{tr(p.mission, lang)}</p>
          </div>
          <div className="card card-row rvl">
            <h3>{tr(p.services_h, lang)}</h3>
            <ul className="checks">{(p.services as unknown[]).map((s, i) => <li key={i}><Icon name="check" /><span>{tr(s, lang)}</span></li>)}</ul>
          </div>
        </div>
      </section>
      <section className="sec deep" style={css('padding:96px 0')}>
        <Svg viewBox="0 0 1440 900" preserveAspectRatio="none" html={'<path d="M900 0C1020 170 1180 380 1440 600V0Z" fill="#fff" fill-opacity=".04"/>'} />
        <div className="wrap"><Figures lang={lang} /></div>
      </section>
      <section className="sec">
        <div className="wrap grid2">
          <div className="card card-row rvl" style={css('flex-direction:row;gap:24px;align-items:flex-start')}>
            <img src="/img/QAS-International-GM3329.webp" alt="QAS International – ISO 9001:2015" width={140} height={98} style={css('border-radius:6px;flex:none')} loading="lazy" />
            <div className="card-row"><h3>{tr(p.qm_h, lang)}</h3><p>{tr(p.qm, lang)}</p></div>
          </div>
          <div className="card card-row rvl"><span className="scn-ico"><Icon name="globe" /></span><h3>{tr(p.intl_h, lang)}</h3><p>{tr(p.intl, lang)}</p></div>
        </div>
      </section>
      <section className="sec sec-alt">
        <div className="wrap">
          <div className="sec-head rvl"><div><h2 className="h2">{tr(p.why_h, lang)}</h2></div></div>
          <div className="grid2">{(p.why as unknown[]).map((w, i) => <div className="card rvl" key={i} style={css('display:flex;gap:16px')}><span className="dot" style={css('background:var(--blue);color:var(--on-blue)')}><Icon name="check" /></span><p style={css('color:var(--ink);font-size:17px;line-height:26px')}>{tr(w, lang)}</p></div>)}</div>
        </div>
      </section>
      <ContactBlock lang={lang} />
    </>
  );
}

export function Legal({ lang, id }: { lang: Lang; id: string }) {
  const legal = S.legal[id][lang] as [string, string][];
  const heads = legal.filter(([tag]) => tag === 'h2').map(([, txt]) => txt);
  const clean = (s: string) => s.replace(/\u00ad/g, '');
  let n = 0;
  return (
    <div className="wrap" style={css('padding:40px var(--gutter) 96px')}>
      <ol className="crumbs" aria-label={t('breadcrumb', lang)}><li><a href={url('index', lang)}>{t('home', lang)}</a></li><li><span aria-current="page">{tr(S.legalTitles[id], lang)}</span></li></ol>
      <h1 style={css('font-size:clamp(32px,4vw,48px);line-height:1.1;margin:12px 0 8px')}>{clean(legal[0][1])}</h1>
      <div className="legal" style={css('margin-top:40px')}>
        {heads.length > 2 ? (
          <>
            <nav className="toc" aria-label={t('toc', lang)} data-toc=""><h2>{t('toc', lang)}</h2><ol>{heads.map((h, i) => <li key={i}><a href={'#s' + (i + 1)}>{clean(h)}</a></li>)}</ol></nav>
            <div className="toc-m"><label className="sr-only" htmlFor="toc-m">{t('toc', lang)}</label><select className="select" id="toc-m" data-toc-select="" defaultValue=""><option value="">{t('toc', lang)}</option>{heads.map((h, i) => <option key={i} value={'s' + (i + 1)}>{clean(h)}</option>)}</select></div>
          </>
        ) : <div />}
        <div className="legal-body">
          {legal.slice(1).map(([tag, txt], i) => {
            if (tag === 'h2') { n += 1; return <h2 key={i} id={'s' + n}>{txt}</h2>; }
            if (tag === 'h3' || tag === 'h4') return <h3 key={i}>{txt}</h3>;
            if (tag === 'li') return <p key={i}>• {txt}</p>;
            if (i === 0) return <p key={i} className="lead" style={css('margin-bottom:24px')}>{txt}</p>;
            return <p key={i}>{txt}</p>;
          })}
          {id === 'impressum' && (
            <p style={css('margin-top:24px')}><b>{t('f_phone', lang)}:</b> <a href={company.phone_href}>{company.phone}</a> · <b>{t('fax', lang)}:</b> {company.fax} · <b>{t('f_email', lang)}:</b> <a href={'mailto:' + company.email}>{company.email}</a></p>
          )}
        </div>
      </div>
    </div>
  );
}
