import { S, company, img, t, tr, type Lang, type Product } from '@/lib/content';
import { CATEGORY_PATHS, url } from '@/lib/routes';
import { ContactBlock, FaqSection, HelpBand, Pcard, Steps7 } from '../Parts';
import { Icon, Svg, css } from '../ui';

export function Home({ lang, endos, showPrices }: { lang: Lang; endos: Product[]; showPrices: boolean }) {
  const P = S.P.index;
  const hero = img('hero-endoscopes');
  // one card per brand, with photo
  const shown: Product[] = [];
  for (const e of endos) if (e.imgs.length && shown.length < 3 && !shown.some((x) => x.brand === e.brand)) shown.push(e);
  const matrix = new Map<string, number>();
  for (const p of endos) matrix.set(p.brand + '|' + p.type, (matrix.get(p.brand + '|' + p.type) || 0) + 1);
  const types = ['Gastroskop', 'Koloskop', 'Bronchoskop', 'Duodenoskop', 'Zystoskop'];
  const mk = img('team-maik-nissen') || img('banner-repair')!;
  const ws = img('team-werkstatt-reparatur');
  const gp = endos.find((x) => x.slug === 'gastroskop-pentax-eg-1580k');
  const countTpl = S.P['gebrauchte-endoskope'].count[lang] as string;

  return (
    <>
      <section className="hero">
        {hero && <div className="hero-img" style={{ backgroundImage: `url(${hero['1600']})` }} role="presentation" />}
        <div className="wrap hero-in">
          <div className="hero-copy">
            <h1>{tr(P.h1, lang)}</h1>
            <p className="lead">{tr(P.lead, lang)}</p>
          </div>
          <div className="scenarios">
            {(P.scenarios as { id: string; icon: string; t: unknown; s: unknown; primary?: boolean }[]).map((s) => (
              <a key={s.id} className={'scn' + (s.primary ? ' is-primary' : '')} href={url(s.id, lang)}>
                <span className="scn-ico"><Icon name={s.icon} /></span>
                <span className="scn-t">{tr(s.t, lang)}</span>
                <span className="scn-s">{tr(s.s, lang)}</span>
                <span className="scn-go">{t('next', lang)} <Icon name="arrow" /></span>
              </a>
            ))}
          </div>
          <div className="trust">{(S.trust as [string, unknown][]).map(([ic, l], i) => <span key={i}><Icon name={ic} />{tr(l, lang)}</span>)}</div>
        </div>
      </section>

      <HelpBand lang={lang} />

      <section className="sec" aria-labelledby="proc-h">
        <div className="wrap">
          <div className="sec-head rvl">
            <div><p className="overline">{tr(P.process_o, lang)}</p><h2 className="h2" id="proc-h">{tr(P.process_h, lang)}</h2><p className="lead">{tr(P.process_s, lang)}</p></div>
            <a className="btn btn-primary" href={url('reparatur-auftrag', lang)} style={css('flex:none')}>{t('cta_repair', lang)} <Icon name="arrow" /></a>
          </div>
          <Steps7 steps={S.repairSteps} lang={lang} />
        </div>
      </section>

      <section className="sec sky" aria-labelledby="pr-h" style={css('padding:112px 0')}>
        <Svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" html={'<defs><filter id="pb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter></defs><ellipse cx="1120" cy="260" rx="300" ry="200" fill="#fff" fill-opacity=".6" filter="url(#pb)"/><circle cx="1560" cy="980" r="760" fill="none" stroke="#fff" stroke-width="1.5" stroke-opacity=".9"/><circle cx="1560" cy="980" r="840" fill="none" stroke="#fff" stroke-width="1" stroke-opacity=".55"/>'} />
        <div className="wrap" style={css('display:flex;flex-direction:column;gap:48px')}>
          <div className="rvl" style={css('display:flex;flex-direction:column;gap:14px;max-width:900px')}>
            <p className="overline">{tr(P.principle_o, lang)}</p>
            <h2 className="h2-xl" id="pr-h">{tr(P.principle_h1, lang)}<br /><span style={css('color:var(--blue-700)')}>{tr(P.principle_h2, lang)}</span></h2>
          </div>
          <div className="cmp">
            <div className="cmp-card cmp-a rvl">
              <div><p className="overline">{tr(P.principle_a_o, lang)}</p><h3>{tr(P.principle_a_t, lang)}</h3></div>
              <ul>{(P.principle_a as unknown[]).map((l, i) => <li key={i}><span className="dot"><Icon name="minus" /></span>{tr(l, lang)}</li>)}</ul>
            </div>
            <div className="cmp-card cmp-b rvl" style={css('transition-delay:.1s')}>
              <div><p className="overline">{tr(P.principle_b_o, lang)}</p><h3>scopeREPAIR</h3></div>
              <ul>{(P.principle_b as unknown[]).map((l, i) => <li key={i}><span className="dot"><Icon name="check" /></span>{tr(l, lang)}</li>)}</ul>
            </div>
          </div>
          <div className="rvl"><a className="pill-link" href={url('rechner', lang)}><Icon name="calc" /> {tr(P.principle_cta, lang)} <Icon name="arrow" /></a></div>
        </div>
      </section>

      <section className="sec" aria-labelledby="used-h">
        <div className="wrap">
          <div className="sec-head rvl">
            <div><p className="overline">{tr(P.used_o, lang)}</p><h2 className="h2" id="used-h">{tr(P.used_h, lang)}</h2></div>
            <a className="link-arrow" href={url('gebrauchte-endoskope', lang)}>{t('cta_all_endoscopes', lang)} ({endos.length}) <Icon name="arrow" /></a>
          </div>
          <div className="grid3 rvl">{shown.map((e) => <Pcard key={e.slug} x={e} lang={lang} showPrices={showPrices} />)}</div>
          <div className="ribbon rvl">
            <span className="ribbon-ico"><Icon name="swap" /></span>
            <div><h3>{tr(P.tradein_t, lang)}</h3><p>{tr(P.tradein_s, lang)}</p></div>
            <a className="btn btn-primary" href={url('ankauf-anfrage', lang)} style={css('flex:none')}>{tr(P.tradein_cta, lang)}</a>
          </div>
        </div>
      </section>

      <section className="sec deep" aria-labelledby="ws-h" style={css('padding:112px 0')}>
        <Svg viewBox="0 0 1440 900" preserveAspectRatio="none" html={'<path d="M900 0C1020 170 1180 380 1440 600V0Z" fill="#fff" fill-opacity=".04"/><path d="M1120 0C1200 120 1300 230 1440 300V0Z" fill="#fff" fill-opacity=".05"/>'} />
        <div className="wrap" style={css('display:flex;flex-direction:column;gap:56px')}>
          <div className="sec-head rvl" style={css('margin:0')}>
            <div><p className="overline" style={css('color:var(--blue)')}>{tr(P.workshop_o, lang)}</p><h2 className="h2-xl" id="ws-h">{tr(P.workshop_h, lang)}</h2></div>
            <a className="btn btn-ghost-inv" href={url('ueber-uns', lang)}><Icon name="award" /> {t('iso_cert', lang)}</a>
          </div>
          <Figures lang={lang} delay />
          <div className="photos2 rvl">
            <figure className="photo"><img src={String(mk['1600'])} alt={`${company.ceo}, ${tr(company.ceo_role, lang)}`} loading="lazy" style={css('object-position:center 25%')} /><figcaption>{company.ceo}, {tr(company.ceo_role, lang)}</figcaption></figure>
            <figure className="photo">{ws ? <img src={String(ws['1600'])} alt={tr(P.workshop_cap1, lang)} loading="lazy" /> : gp && gp.imgs[0] ? <img src={String(gp.imgs[0]['960'])} alt={gp.title[lang]} loading="lazy" /> : null}<figcaption>{tr(P.workshop_cap1, lang)}</figcaption></figure>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="br-h">
        <div className="wrap">
          <div className="sec-head rvl"><div><p className="overline">{tr(P.brands_o, lang)}</p><h2 className="h2" id="br-h">{tr(P.brands_h, lang)}</h2><p className="lead">{tr(P.brands_s, lang)}</p></div></div>
          <table className="matrix rvl">
            <thead><tr><th scope="col"><span className="sr-only">{t('f_brand', lang)}</span></th>{types.map((ty) => <th scope="col" key={ty}>{tr(S.typesPlural[ty], lang)}</th>)}</tr></thead>
            <tbody>
              {['Olympus', 'Pentax', 'Fujinon'].map((b) => (
                <tr key={b}><th scope="row">{b}</th>
                  {types.map((ty) => {
                    const n = matrix.get(b + '|' + ty) || 0;
                    return (
                      <td key={ty} data-l={tr(S.typesPlural[ty], lang)}>
                        {n ? <a href={CATEGORY_PATHS[b.toLowerCase()][lang] + '?typ=' + ty.toLowerCase()}>{countTpl.replace('{n}', String(n))} <Icon name="chev-r" /></a> : <span className="zero">—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <FaqSection items={S.faq.home[lang]} lang={lang} alt />
      <ContactBlock lang={lang} />
    </>
  );
}

export function Figures({ lang, delay = false }: { lang: Lang; delay?: boolean }) {
  return (
    <div className="figs">
      {(S.figures as { num: string; pre?: unknown; unit?: unknown; label: unknown }[]).map((f, i) => (
        <div className="fig rvl" key={i} style={delay ? { transitionDelay: `${i * 80}ms` } : undefined}>
          <span className="fig-num">{f.pre ? <small>{tr(f.pre, lang)}</small> : null}{f.num}{f.unit ? <em> {tr(f.unit, lang)}</em> : null}</span>
          <span className="fig-l">{tr(f.label, lang)}</span>
        </div>
      ))}
    </div>
  );
}
