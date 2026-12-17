/**
 * One-time data import: the 158 devices of the live site, the contact settings and the first CMS user.
 * Idempotent: does nothing for parts that already have data.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';

type L = { de: string; en: string };
type Img = Record<string, string | number>;
type Src = {
  slug: string; kind: string; brand: string; type: string; cond: string; model: string; title: L;
  specs: { key: string; vals: { de: string[]; en: string[] } }[];
  imgs: Img[]; acc: { de: { name: string; desc: string; img: Img | null }[]; en: { name: string; desc: string; img: Img | null }[] };
  desc: { de: [string, string][]; en: [string, string][] }; path: L;
};

const text = (t: string) => ({ type: 'text', text: t, format: 0, detail: 0, mode: 'normal', style: '', version: 1 });
const block = (type: string, t: string, tag?: string) => ({
  type, ...(tag ? { tag } : { textFormat: 0, textStyle: '' }), format: '', indent: 0, version: 1, direction: 'ltr', children: [text(t)],
});
/** [[tag, text], …] from the live site → Lexical rich text */
function lexical(items: [string, string][]) {
  if (!items.length) return null;
  const children = items.map(([tag, t]) => (tag === 'h2' || tag === 'h3' ? block('heading', t, tag) : block('paragraph', t)));
  return { root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children } };
}
const legacy = (img: Img | null | undefined) => (img && img['960'] ? String(img['960']) : undefined);

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const ctx = { disableRevalidate: true, skipRedirects: true };
  const root = process.cwd();
  const site = JSON.parse(fs.readFileSync(path.join(root, 'content/site.json'), 'utf8'));
  const products: Src[] = JSON.parse(fs.readFileSync(path.join(root, 'content/products.json'), 'utf8'));

  // settings
  const c = site.company;
  const hours = site.hours as [L, string][];
  await payload.updateGlobal({ slug: 'settings', locale: 'de', req, context: ctx, data: {
    showPrices: true, announcement: '', phone: c.phone, fax: c.fax, email: c.email, street: c.street, zip: c.zip, city: c.city,
    ceo: c.ceo, ceoRole: c.ceo_role.de, hours: hours.map(([d, time]) => ({ days: d.de, time })),
  } });
  const s = await payload.findGlobal({ slug: 'settings', locale: 'de', req });
  await payload.updateGlobal({ slug: 'settings', locale: 'en', req, context: ctx, data: {
    ceoRole: c.ceo_role.en, hours: (s.hours || []).map((h: { id?: string | null; time: string }, i: number) => ({ id: h.id, time: h.time, days: hours[i][0].en })),
  } });

  // catalogue
  const count = await payload.count({ collection: 'products', req });
  if (count.totalDocs === 0) {
    for (const p of products) {
      const doc = await payload.create({ collection: 'products', locale: 'de', req, context: ctx, data: {
        kind: p.kind as 'endoscope' | 'system' | 'other', brand: p.brand, type: p.type, condition: p.cond, model: p.model, title: p.title.de,
        price: null, hidden: false, slug: p.slug, pathDe: p.path.de, pathEn: p.path.en,
        photos: p.imgs.map((im) => ({ legacy: legacy(im) })),
        specs: p.specs.map((sp) => ({ key: sp.key, values: sp.vals.de.join(' · ') })),
        description: lexical(p.desc.de),
        accessories: p.acc.de.map((a) => ({ name: a.name, description: a.desc || undefined, legacy: legacy(a.img) })),
      } as never });
      await payload.update({ collection: 'products', id: doc.id, locale: 'en', req, context: ctx, data: {
        title: p.title.en,
        specs: (doc.specs || []).map((row: { id?: string | null; key: string }, i: number) => ({ id: row.id, key: row.key, values: p.specs[i].vals.en.join(' · ') })),
        description: lexical(p.desc.en),
        accessories: p.acc.en.map((a) => ({ name: a.name, description: a.desc || undefined, legacy: legacy(a.img) })),
      } as never });
    }
    payload.logger.info(`seed: ${products.length} products imported`);
  }

  // first CMS user (otherwise anyone could open /admin first and create one)
  const users = await payload.count({ collection: 'users', req });
  const password = process.env.ADMIN_PASSWORD;
  if (users.totalDocs === 0 && password) {
    await payload.create({ collection: 'users', req, data: { email: process.env.ADMIN_EMAIL || 'admin@scoperepair.de', password, name: 'Admin' } });
    payload.logger.info('seed: first user created');
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ collection: 'products', where: { id: { exists: true } }, req, context: { disableRevalidate: true, skipRedirects: true } });
}
