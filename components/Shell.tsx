import { S, LANGS, LANG_NAMES, company, t, tr, type Lang } from '@/lib/content';
import { CATEGORY_PATHS, url } from '@/lib/routes';
import { Flag, Icon } from './ui';

type NavItem = { id: string; label: unknown; sub?: unknown; query?: string; children?: NavItem[] };

const BRAND_CAT: Record<string, string> = { '?hersteller=olympus': 'olympus', '?hersteller=pentax': 'pentax', '?hersteller=fujinon': 'fujinon' };

/** Nav children with a brand query point to the live SEO category pages. */
function childHref(c: NavItem, lang: Lang) {
  const cat = c.query ? BRAND_CAT[c.query] : undefined;
  return cat ? CATEGORY_PATHS[cat][lang] : url(c.id, lang, c.query || '');
}

function isActive(item: NavItem, page: string) {
  return page === item.id || !!(item.children && item.children.some((c) => c.id === page)) ||
    (page === 'produkt' && item.id === 'gebrauchte-endoskope') ||
    (['reparatur-auftrag', 'leihgeraet-anfragen', 'leihgeraete', 'rechner'].includes(page) && item.id === 'reparatur') ||
    (page === 'ankauf-anfrage' && item.id === 'ankauf');
}

export function Header({ lang, page, alt, announcement }: { lang: Lang; page: string; alt: Record<Lang, string>; announcement?: string }) {
  const nav = S.nav as NavItem[];
  const cur = (on: boolean) => (on ? { 'aria-current': 'page' as const } : {});
  return (
    <>
      {announcement ? <div className="announce" role="note"><div className="wrap">{announcement}</div></div> : null}
      <header className="hdr" data-hdr="">
        <div className="wrap hdr-in">
          <a className="hdr-logo" href={url('index', lang)} aria-label={`scopeREPAIR – ${t('home', lang)}`}><img src="/img/scopeREPAIR-Logo2025-300small.webp" alt="scopeREPAIR GmbH" width={158} height={60} /></a>
          <div className="hdr-main">
            <div className="hdr-top">
              <a className="hdr-phone" href={company.phone_href}><Icon name="phone" /> {company.phone}</a>
              <a className="btn btn-primary btn-xs" href={url('reparatur-auftrag', lang)}>{t('cta_repair', lang)}</a>
              <div className="lang" data-dd="">
                <button type="button" className="lang-btn" aria-haspopup="true" aria-expanded="false" aria-label={`${t('language', lang)}: ${LANG_NAMES[lang]}`} data-dd-btn=""><Flag l={lang} /><span>{lang.toUpperCase()}</span><Icon name="chev" cls="chev" /></button>
                <div className="dd" data-dd-menu="">
                  {LANGS.map((l) => (
                    <a key={l} href={alt[l]} hrefLang={l} lang={l} {...(l === lang ? { 'aria-current': 'true' as const } : {})}><Flag l={l} /><b>{l.toUpperCase()}</b>{LANG_NAMES[l]}{l === lang && <Icon name="check" cls="check" />}</a>
                  ))}
                </div>
              </div>
            </div>
            <nav className="nav" aria-label={t('menu', lang)}>
              {nav.map((item) => {
                const active = isActive(item, page);
                return (
                  <div className="nav-item" key={item.id} {...(item.children ? { 'data-dd': '', 'data-dd-hover': '' } : {})}>
                    {item.children ? (
                      <>
                        <button type="button" className="nav-link" aria-haspopup="true" aria-expanded="false" data-dd-btn="" {...cur(active)}>{tr(item.label, lang)}<Icon name="chev" cls="chev" /></button>
                        <div className="dd" data-dd-menu="">
                          {item.children.map((c, i) => <a key={i} href={childHref(c, lang)} {...cur(page === c.id && !c.query)}>{tr(c.label, lang)}{c.sub ? <span>{tr(c.sub, lang)}</span> : null}</a>)}
                        </div>
                      </>
                    ) : (
                      <a className="nav-link" href={url(item.id, lang)} {...cur(active)}>{tr(item.label, lang)}</a>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>
          <div className="hdr-m">
            <a className="icon-btn" href={company.phone_href} aria-label={`${t('cta_call', lang)}: ${company.phone}`}><Icon name="phone" /></a>
            <button type="button" className="burger" aria-expanded="false" aria-controls="mnav" aria-label={t('menu', lang)} data-burger=""><Icon name="menu" /></button>
          </div>
        </div>
      </header>

      <div className="mnav" id="mnav" data-mnav="" aria-label={t('menu', lang)} hidden>
        {nav.map((item) => {
          const active = isActive(item, page);
          return (
            <div className="mnav-group" key={item.id}>
              {item.children ? (
                <>
                  <button type="button" className="mnav-row" aria-expanded="false" data-mnav-toggle="" {...cur(active)}>{tr(item.label, lang)}<Icon name="chev" cls="chev" /></button>
                  <div className="mnav-sub"><div>{item.children.map((c, i) => <a key={i} href={childHref(c, lang)} {...cur(page === c.id && !c.query)}>{tr(c.label, lang)}</a>)}</div></div>
                </>
              ) : (
                <a className="mnav-row" href={url(item.id, lang)} {...cur(active)}>{tr(item.label, lang)}<Icon name="chev-r" cls="chev" /></a>
              )}
            </div>
          );
        })}
        <div className="mnav-cta">
          <a className="btn btn-primary btn-block" href={url('reparatur-auftrag', lang)}>{t('cta_repair', lang)}</a>
          <a className="btn btn-secondary btn-block" href={company.phone_href}><Icon name="phone" /> {company.phone}</a>
        </div>
        <div className="mnav-langs">{LANGS.map((l) => <a key={l} href={alt[l]} lang={l} {...(l === lang ? { 'aria-current': 'true' as const } : {})}><Flag l={l} />{l.toUpperCase()}</a>)}</div>
      </div>
    </>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const cols = S.footerCols as [unknown, [string, unknown][]][];
  return (
    <footer className="ftr">
      <div className="wrap ftr-in">
        <div className="ftr-brand">
          <img className="ftr-logo" src="/img/scopeREPAIR-Logo2025-300small.webp" alt="scopeREPAIR GmbH" width={116} height={44} loading="lazy" />
          <p>{lang === 'de' ? 'Unabhängiger Service für Reparatur, Verkauf und Ankauf flexibler Endoskope.' : 'Independent service for repair, sale and buy-back of flexible endoscopes.'}</p>
          <div className="ftr-iso"><Icon name="award" />{t('iso_cert', lang)}</div>
        </div>
        {cols.map(([title, links], i) => (
          <div key={i}><h4>{tr(title, lang)}</h4><ul>{links.map(([id, l]) => <li key={id}><a href={url(id, lang)}>{tr(l, lang)}</a></li>)}</ul></div>
        ))}
        <div><h4>{tr((S.nav as NavItem[])[S.nav.length - 1].label, lang)}</h4><ul>
          <li><a href={company.phone_href}>{company.phone}</a></li>
          <li><a href={'mailto:' + company.email}>{company.email}</a></li>
          <li>{company.street}<br />{company.zip} {company.city}</li>
        </ul></div>
      </div>
      <div className="ftr-legal"><div className="wrap">
        <span>© {new Date().getFullYear()} scopeREPAIR GmbH</span>
        <nav aria-label="Legal">{(S.legalLinks as [string, unknown][]).map(([id, l]) => <a key={id} href={url(id, lang)}>{tr(l, lang)}</a>)}<a href="#" data-cookie-open="">{t('cookie_title', lang)}</a></nav>
      </div></div>
    </footer>
  );
}

export function Cookie({ lang }: { lang: Lang }) {
  return (
    <div className="ck" role="dialog" aria-live="polite" aria-labelledby="ck-h" data-cookie="" hidden>
      <div className="ck-in">
        <div className="ck-copy"><h2 id="ck-h">{t('cookie_h', lang)}</h2><p>{t('cookie_t', lang)} <a href={url('datenschutz', lang)}>{t('cookie_more', lang)}</a></p></div>
        <div className="ck-actions">
          <button type="button" className="btn btn-secondary" data-cookie-set="min">{t('cookie_min', lang)}</button>
          <button type="button" className="btn btn-primary" data-cookie-set="all">{t('cookie_all', lang)}</button>
        </div>
      </div>
    </div>
  );
}

export function i18nScript(lang: Lang) {
  const G = S.P['gebrauchte-endoskope'];
  return 'window.I18N=' + JSON.stringify({
    required: t('err_required', lang), choose: t('err_choose', lang), email: t('err_email', lang), phone: t('err_phone', lang), zip: t('err_zip', lang),
    consent: t('err_consent', lang), summary: t('err_summary', lang), sending: t('sending', lang),
    photo_remove: t('photo_remove', lang), step_of: t('step_of', lang), lang, show: G.show_results[lang], count: G.count[lang], more: G.more[lang],
    photo_n: S.P.produkt.photo_n[lang], morning: t('morning', lang), afternoon: t('afternoon', lang),
  }).replace(/</g, '\\u003c') + ';';
}
