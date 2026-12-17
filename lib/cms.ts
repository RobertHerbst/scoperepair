import 'server-only';
import { cache } from 'react';
import { getPayload } from 'payload';
import config from '@payload-config';
import { S, siteStore, type Img, type L, type Product } from './content';

export const payloadClient = () => getPayload({ config });

const SPEC_HINT: Record<string, L> = {
  Einführschlauch: { de: 'Ø · Arbeitslänge · Gesamtlänge', en: 'Ø · working length · total length' },
  Abwinkelung: { de: 'auf · ab · links · rechts', en: 'up · down · left · right' },
  'Optisches System': { de: 'Blickfeld · Blickrichtung · Tiefenschärfe', en: 'field of view · direction · depth of field' },
};

type Media = { url?: string | null; sizes?: Record<string, { url?: string | null } | undefined> | null } | number | null | undefined;
type Photo = { image?: Media; legacy?: string | null };

function photo(p: Photo): Img | null {
  const m = p.image;
  if (m && typeof m === 'object' && m.url) {
    const s = m.sizes || {};
    const pick = (k: string) => s[k]?.url || m.url!;
    return { '480': pick('w480'), '960': pick('w960'), '1600': pick('w1600') };
  }
  if (p.legacy) return { '480': p.legacy.replace('-960.webp', '-480.webp'), '960': p.legacy, '1600': p.legacy.replace('-960.webp', '-1600.webp') };
  return null;
}

const split = (v?: string | null) => (v ? v.split(/\s*·\s*/).map((x) => x.trim()).filter(Boolean) : []);
const loc = <T,>(v: unknown, lang: 'de' | 'en'): T | undefined => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, T>)[lang] : (v as T));

/* eslint-disable @typescript-eslint/no-explicit-any */
function toProduct(d: any): Product {
  const specs = (d.specs || []).map((s: any) => {
    const de = split(loc<string>(s.values, 'de')), en = split(loc<string>(s.values, 'en'));
    return { key: s.key, label: S.specLabels[s.key] || { de: s.key, en: s.key }, hint: SPEC_HINT[s.key] || { de: '', en: '' }, vals: { de, en: en.length ? en : de } };
  }).filter((s: any) => s.vals.de.length);
  const spec0 = (k: string) => specs.find((s: any) => s.key === k)?.vals.de[0] || '';
  const acc = (lang: 'de' | 'en') => (loc<any[]>(d.accessories, lang) || []).map((a: any) => ({ name: a.name, description: a.description || '', img: photo(a), desc: a.description || '' }));
  const slug = (x: string) => x.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const titleDe = loc<string>(d.title, 'de') || d.model;
  return {
    slug: d.slug, kind: d.kind, liveKind: d.kind, brand: d.brand, brandSlug: slug(d.brand), type: d.type, typeSlug: slug(d.type),
    cond: d.condition, condSlug: slug(d.condition), model: d.model,
    title: { de: titleDe, en: loc<string>(d.title, 'en') || titleDe },
    dia: spec0('Einführschlauch'), channel: spec0('Arbeitskanal'), specs,
    imgs: (d.photos || []).map(photo).filter(Boolean) as Img[],
    acc: { de: acc('de'), en: acc('en') },
    desc: { de: loc(d.description, 'de') || null, en: loc(d.description, 'en') || null },
    path: { de: d.pathDe, en: d.pathEn }, price: typeof d.price === 'number' ? d.price : null, hidden: Boolean(d.hidden),
  };
}

/** Whole catalogue (both languages), once per request – and once per build worker while prerendering. */
let buildCatalog: Promise<Product[]> | null = null;
export const getCatalog = cache(async (): Promise<Product[]> => {
  if (process.env.NEXT_PHASE === 'phase-production-build') return (buildCatalog ||= loadCatalog());
  return loadCatalog();
});
async function loadCatalog(): Promise<Product[]> {
  const payload = await payloadClient();
  const res = await payload.find({ collection: 'products', locale: 'all', depth: 1, limit: 2000, pagination: false, sort: 'model' });
  return res.docs.map(toProduct).sort((a, b) => a.brand.localeCompare(b.brand) || a.model.localeCompare(b.model));
}

/** CMS settings → contact data, hours, price switch, announcement (per request). */
export const initSettings = cache(async () => {
  const st = siteStore();
  try {
    const payload = await payloadClient();
    const s: any = await payload.findGlobal({ slug: 'settings', locale: 'all', depth: 0 });
    const phone = s.phone || st.company.phone;
    st.company = {
      ...st.company, phone, phone_href: 'tel:' + phone.replace(/[^\d+]/g, '').replace(/^0/, '+49'), fax: s.fax || st.company.fax, email: s.email || st.company.email,
      street: s.street || st.company.street, zip: s.zip || st.company.zip, city: s.city || st.company.city, ceo: s.ceo || st.company.ceo,
      ceo_role: s.ceoRole?.de ? { de: s.ceoRole.de, en: s.ceoRole.en || s.ceoRole.de } : st.company.ceo_role,
    };
    if (Array.isArray(s.hours) && s.hours.length) st.hours = s.hours.map((h: any) => [{ de: h.days?.de || '', en: h.days?.en || h.days?.de || '' }, h.time]);
    st.showPrices = s.showPrices !== false;
    st.announcement = { de: s.announcement?.de || '', en: s.announcement?.en || '' };
  } catch (e) {
    console.error('settings: using defaults', e);
  }
  return st;
});

export async function findRedirect(path: string): Promise<string | null> {
  const payload = await payloadClient();
  const r = await payload.find({ collection: 'redirects', where: { from: { equals: path } }, limit: 1, depth: 0 });
  return r.docs[0]?.to || null;
}
/* eslint-enable @typescript-eslint/no-explicit-any */
