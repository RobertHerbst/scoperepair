import { CATEGORIES, type Lang, type Product } from './content';

/**
 * URL scheme = the live scoperepair.de (WordPress) URLs, so nothing changes for Google.
 * DE lives at the root, EN under /en/. Pages that do not exist on the live site
 * (Leihgeräte, Kostenrechner, the request wizards) get new addresses in the same style.
 */
export const PAGE_PATHS: Record<string, { de: string; en: string }> = {
  index: { de: '/', en: '/en/' },
  reparatur: { de: '/endoskop-reparatur-service/', en: '/en/endoscope-repair/' },
  'reparatur-auftrag': { de: '/abholauftrag/', en: '/en/pick-up-order/' },
  leihgeraete: { de: '/leihgeraete/', en: '/en/loaner-devices/' },
  'leihgeraet-anfragen': { de: '/leihgeraet-anfragen/', en: '/en/request-loaner/' },
  'gebrauchte-endoskope': { de: '/gebrauchte-endoskope/', en: '/en/used-endoscopes/' },
  ankauf: { de: '/ankauf/', en: '/en/purchase/' },
  'ankauf-anfrage': { de: '/geraet-verkaufen/', en: '/en/sell-device/' },
  'endoskopie-anlagen': { de: '/endoskopie-anlagen/', en: '/en/endoscopy-systems/' },
  rechner: { de: '/kostenrechner/', en: '/en/cost-calculator/' },
  'ueber-uns': { de: '/ueber-uns/', en: '/en/about-us/' },
  kontakt: { de: '/kontakt/', en: '/en/contact-us/' },
  impressum: { de: '/impressum/', en: '/en/informations/' },
  datenschutz: { de: '/datenschutz/', en: '/en/privacy-policy/' },
  agb: { de: '/agb/', en: '/en/tos/' },
  rechtliches: { de: '/rechte/', en: '/en/copyrights/' },
};

/** Live category pages (filtered catalogue). */
export const CATEGORY_PATHS: Record<string, { de: string; en: string }> = {
  olympus: { de: '/gebrauchte-endoskope/gebrauchte-olympus-endoskope/', en: '/en/used-endoscopes/used-olympus-endoscopes/' },
  pentax: { de: '/gebrauchte-endoskope/gebrauchte-pentax-endoskope/', en: '/en/used-endoscopes/used-pentax-endoscopes/' },
  fujinon: { de: '/gebrauchte-endoskope/gebrauchte-fujinon-endoskope/', en: '/en/used-endoscopes/used-fujinon-endoscopes/' },
  zubehoer: { de: '/gebrauchte-endoskope/gebrauchtes-endoskopie-zubehoer/', en: '/en/used-endoscopes/used-endoscopy-accessories/' },
};

export type Route =
  | { kind: 'page'; id: string; lang: Lang; path: string }
  | { kind: 'category'; id: 'gebrauchte-endoskope'; cat: string; lang: Lang; path: string }
  | { kind: 'product'; id: 'produkt'; product: Product; lang: Lang; path: string };

export function url(id: string, lang: Lang, query = ''): string {
  const p = PAGE_PATHS[id];
  if (!p) return '#';
  return p[lang] + query;
}

export function purl(prod: Product, lang: Lang): string {
  return prod.path[lang];
}

const tables = new WeakMap<Product[], Map<string, Route>>();
function buildTable(products: Product[]) {
  const cached = tables.get(products);
  if (cached) return cached;
  const table = new Map<string, Route>();
  const add = (r: Route) => table.set(r.path, r);
  for (const [id, p] of Object.entries(PAGE_PATHS)) for (const lang of ['de', 'en'] as Lang[]) add({ kind: 'page', id, lang, path: p[lang] });
  for (const [cat, p] of Object.entries(CATEGORY_PATHS)) {
    if (!CATEGORIES[cat]) continue;
    for (const lang of ['de', 'en'] as Lang[]) add({ kind: 'category', id: 'gebrauchte-endoskope', cat, lang, path: p[lang] });
  }
  for (const product of products) {
    if (product.hidden) continue;
    for (const lang of ['de', 'en'] as Lang[]) if (product.path[lang] && !table.has(product.path[lang])) add({ kind: 'product', id: 'produkt', product, lang, path: product.path[lang] });
  }
  tables.set(products, table);
  return table;
}

export function pathFromSlug(slug?: string[]): string {
  const parts = (slug || []).map((s) => decodeURIComponent(s));
  return '/' + parts.join('/') + (parts.length ? '/' : '');
}

export function resolve(slug: string[] | undefined, products: Product[]): Route | null {
  return buildTable(products).get(pathFromSlug(slug)) || null;
}

export function langOf(slug?: string[]): Lang {
  return slug && slug[0] === 'en' ? 'en' : 'de';
}

export function allRoutes(products: Product[]): Route[] {
  return [...buildTable(products).values()];
}

/** Same page in the other language (for the language switch and hreflang). */
export function altPath(r: Route, lang: Lang): string {
  if (r.kind === 'product') return r.product.path[lang];
  if (r.kind === 'category') return CATEGORY_PATHS[r.cat][lang];
  return PAGE_PATHS[r.id][lang];
}

/** Old prototype addresses (/v1/de/reparatur.html …) → new page. */
export function legacyTarget(slug: string[] | undefined, products: Product[]): string | null {
  const s = slug || [];
  if (!s.length || !['v1', 'v2', 'prototyp'].includes(s[0])) return null;
  const lang: Lang = s[1] === 'en' ? 'en' : 'de';
  const rest = s.slice(2);
  if (rest[0] === 'endoskop' && rest[1]) {
    const p = products.find((x) => x.slug === rest[1].replace(/\.html$/, ''));
    if (p) return p.path[lang];
  }
  const id = (rest[0] || 'index').replace(/\.html$/, '');
  return (PAGE_PATHS[id] || PAGE_PATHS.index)[lang];
}
