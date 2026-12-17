import site from '@/content/site.json';
import { cache } from 'react';
import categoriesRaw from '@/content/categories.json';
import seoRaw from '@/content/seo.json';

export type Lang = 'de' | 'en';
export const LANGS: Lang[] = ['de', 'en'];
export const LANG_NAMES: Record<Lang, string> = { de: 'Deutsch', en: 'English' };

export type L = { de: string; en: string };
export type Img = Record<string, string | number>; // {"480": url, "960": url, "1600": url, ratio}

// The exported JSON is loosely typed on purpose (it mirrors content.py 1:1).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const S: any = site;

export type Spec = { key: string; label: L; hint: L; vals: { de: string[]; en: string[] } };
export type Product = {
  slug: string; kind: 'endoscope' | 'system' | 'other'; liveKind: string;
  brand: string; brandSlug: string; type: string; typeSlug: string; cond: string; condSlug: string; model: string;
  title: L; dia: string; channel: string; specs: Spec[]; imgs: Img[];
  acc: { de: { name: string; desc: string; img: Img | null }[]; en: { name: string; desc: string; img: Img | null }[] };
  desc: { de: unknown; en: unknown }; // Lexical rich text
  path: L; price: number | null; hidden: boolean;
};
export const CATEGORIES = categoriesRaw as Record<string, Record<Lang, { h1: string; lead: string }>>;
export const SEO = seoRaw as Record<string, { title: string | null; description: string | null }>;

/** Value for the current language from an L() object; plain strings pass through. */
export function tr(d: unknown, lang: Lang): string {
  if (d == null) return '';
  if (typeof d === 'string' || typeof d === 'number') return String(d);
  const o = d as Record<string, string>;
  return o[lang] || o.en || o.de || '';
}

/** UI string from T with {placeholders}. */
export function t(key: string, lang: Lang, kw?: Record<string, string | number>): string {
  let s = tr(S.T[key], lang);
  if (kw) for (const k of Object.keys(kw)) s = s.split('{' + k + '}').join(String(kw[k]));
  return s;
}

export function fmtEur(v: number, lang: Lang): string {
  if (lang === 'en') return '€' + v.toLocaleString('en-US');
  return v.toLocaleString('en-US').replace(/,/g, '\u202f') + '\u00a0€';
}

/** Contact data and opening hours: defaults from content/site.json, overridden per request by the CMS settings. */
type Company = typeof S.company;
const store = cache(() => ({ company: S.company as Company, hours: S.hours as [L, string][], showPrices: true, announcement: { de: '', en: '' } as L }));
export const co = (): Company => store().company;
export const hoursList = () => store().hours;
export const siteStore = store;
export const img = (key: string): Img | undefined => S.images[key] || undefined;
