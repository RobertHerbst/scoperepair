import type { CollectionConfig, CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionBeforeChangeHook, PayloadRequest } from 'payload';
import { anyone, loggedIn, revalidateSite, slugify } from '../util';

const L = (de: string, ru: string) => ({ de, ru });

export const BRANDS = ['Olympus', 'Pentax', 'Fujinon', 'Storz', 'Erbe', 'Andere'];
export const TYPES: [string, string, string][] = [
  ['Gastroskop', 'Gastroskop', 'Гастроскоп'], ['Koloskop', 'Koloskop', 'Колоноскоп'], ['Bronchoskop', 'Bronchoskop', 'Бронхоскоп'],
  ['Duodenoskop', 'Duodenoskop', 'Дуоденоскоп'], ['Zystoskop', 'Zystoskop', 'Цистоскоп'], ['Ultraschallendoskop', 'Ultraschallendoskop', 'Ультразвуковой эндоскоп'],
  ['Prozessor/Lichtquelle', 'Prozessor / Lichtquelle', 'Процессор / источник света'], ['HF-Chirurgiegerät', 'HF-Chirurgiegerät', 'ВЧ-хирургический аппарат'],
];
export const CONDITIONS: [string, string, string][] = [
  ['Generalüberholt', 'Generalüberholt', 'Восстановлен (generalüberholt)'], ['Sehr guter Gebrauchtzustand', 'Sehr guter Gebrauchtzustand', 'Б/у, очень хорошее состояние'],
  ['Guter Gebrauchtzustand', 'Guter Gebrauchtzustand', 'Б/у, хорошее состояние'],
];
export const SPEC_KEYS: [string, string, string][] = [
  ['Einführschlauch', 'Einführungsschlauch', 'Вводная трубка'], ['Arbeitskanal', 'Arbeitskanal', 'Рабочий канал'], ['Abwinkelung', 'Abwinkelung', 'Изгиб'],
  ['Optisches System', 'Optisches System', 'Оптическая система'], ['Kompatibilität', 'Kompatibilität', 'Совместимость'], ['Lieferumfang', 'Lieferumfang', 'Комплект поставки'],
  ['Sonstiges', 'Sonstiges', 'Прочее'],
];
export const KIND_PREFIX: Record<string, string> = { endoscope: 'endoskop', system: 'prozessor', other: 'zubehoer' };

const opts = (list: [string, string, string][]) => list.map(([value, de, en]) => ({ value, label: L(de, en) }));
const normPath = (p: string) => {
  let s = String(p || '').trim();
  if (!s) return s;
  if (!s.startsWith('/')) s = '/' + s;
  if (!s.endsWith('/')) s += '/';
  return s.replace(/\/{2,}/g, '/');
};

/** Where a deleted product sends its visitors (keeps the link equity of live URLs). */
export function fallbackPath(doc: { kind?: string; brand?: string }, lang: 'de' | 'en') {
  const brandCat: Record<string, { de: string; en: string }> = {
    Olympus: { de: '/gebrauchte-endoskope/gebrauchte-olympus-endoskope/', en: '/en/used-endoscopes/used-olympus-endoscopes/' },
    Pentax: { de: '/gebrauchte-endoskope/gebrauchte-pentax-endoskope/', en: '/en/used-endoscopes/used-pentax-endoscopes/' },
    Fujinon: { de: '/gebrauchte-endoskope/gebrauchte-fujinon-endoskope/', en: '/en/used-endoscopes/used-fujinon-endoscopes/' },
  };
  if (doc.kind === 'system') return lang === 'de' ? '/endoskopie-anlagen/' : '/en/endoscopy-systems/';
  if (doc.kind === 'other') return lang === 'de' ? '/gebrauchte-endoskope/gebrauchtes-endoskopie-zubehoer/' : '/en/used-endoscopes/used-endoscopy-accessories/';
  return (doc.brand && brandCat[doc.brand]?.[lang]) || (lang === 'de' ? '/gebrauchte-endoskope/' : '/en/used-endoscopes/');
}

async function upsertRedirect(req: PayloadRequest, from: string, to: string) {
  if (!from || !to || from === to) return;
  const { payload } = req;
  // a redirect must never point at itself or shadow a live page
  await payload.delete({ collection: 'redirects', where: { from: { equals: to } }, req, overrideAccess: true });
  const existing = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, req, overrideAccess: true });
  if (existing.docs[0]) await payload.update({ collection: 'redirects', id: existing.docs[0].id, data: { to }, req, overrideAccess: true });
  else await payload.create({ collection: 'redirects', data: { from, to }, req, overrideAccess: true });
  // chains: old redirects that pointed to `from` now point to `to`
  await payload.update({ collection: 'redirects', where: { to: { equals: from } }, data: { to }, req, overrideAccess: true });
}

const beforeChange: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const kind = data.kind || originalDoc?.kind || 'endoscope';
  if (!data.slug && !originalDoc?.slug) {
    const type = data.type || originalDoc?.type || '';
    data.slug = slugify(`${type.split('/')[0]} ${data.brand || ''} ${data.model || ''}`);
  }
  const slug = data.slug || originalDoc?.slug;
  const prefix = KIND_PREFIX[kind] || 'endoskop';
  if (data.pathDe !== undefined || !originalDoc?.pathDe) data.pathDe = normPath(data.pathDe || `/${prefix}/${slug}/`);
  if (data.pathEn !== undefined || !originalDoc?.pathEn) data.pathEn = normPath(data.pathEn || `/en/${prefix}/${slug}/`);
  if (data.pathEn && !data.pathEn.startsWith('/en/')) data.pathEn = normPath('/en' + data.pathEn);
  return data;
};

const afterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req, context }) => {
  if (operation === 'update' && previousDoc && !context.skipRedirects) {
    if (previousDoc.pathDe && previousDoc.pathDe !== doc.pathDe) await upsertRedirect(req, previousDoc.pathDe, doc.pathDe);
    if (previousDoc.pathEn && previousDoc.pathEn !== doc.pathEn) await upsertRedirect(req, previousDoc.pathEn, doc.pathEn);
  }
  revalidateSite(context);
  return doc;
};

const afterDelete: CollectionAfterDeleteHook = async ({ doc, req, context }) => {
  if (doc.pathDe) await upsertRedirect(req, doc.pathDe, fallbackPath(doc, 'de'));
  if (doc.pathEn) await upsertRedirect(req, doc.pathEn, fallbackPath(doc, 'en'));
  revalidateSite(context);
};

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: L('Gerät', 'Аппарат'), plural: L('Geräte', 'Аппараты') },
  admin: {
    useAsTitle: 'model',
    defaultColumns: ['model', 'brand', 'type', 'condition', 'price', 'hidden', 'updatedAt'],
    listSearchableFields: ['model', 'title', 'slug'],
    group: L('Katalog', 'Каталог'),
    pagination: { defaultLimit: 50 },
    description: L('Gebrauchte Endoskope, Prozessoren und Zubehör. Änderungen sind nach dem Speichern sofort auf der Website.', 'Б/у эндоскопы, процессоры и аксессуары. Изменения появляются на сайте сразу после сохранения.'),
    preview: (doc, { locale }) => (locale === 'en' ? (doc.pathEn as string) : (doc.pathDe as string)) || null,
  },
  defaultSort: 'model',
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  hooks: { beforeChange: [beforeChange], afterChange: [afterChange], afterDelete: [afterDelete] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'kind', type: 'select', required: true, defaultValue: 'endoscope', label: L('Art', 'Вид'), admin: { width: '33%' },
          options: [{ value: 'endoscope', label: L('Endoskop', 'Эндоскоп') }, { value: 'system', label: L('Prozessor / Anlage', 'Процессор / система') }, { value: 'other', label: L('Zubehör', 'Аксессуар') }] },
        { name: 'brand', type: 'select', required: true, label: L('Hersteller', 'Производитель'), options: BRANDS.map((b) => ({ value: b, label: b })), admin: { width: '33%' } },
        { name: 'type', type: 'select', required: true, label: L('Gerätetyp', 'Тип аппарата'), options: opts(TYPES), admin: { width: '34%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'model', type: 'text', required: true, label: L('Modell', 'Модель'), admin: { width: '33%', placeholder: 'GIF-H190' } },
        { name: 'condition', type: 'select', required: true, defaultValue: 'Generalüberholt', label: L('Zustand', 'Состояние'), options: opts(CONDITIONS), admin: { width: '33%' } },
        { name: 'price', type: 'number', min: 0, label: L('Preis (€, netto)', 'Цена (€, нетто)'), admin: { width: '34%', components: { Cell: '@/cms/admin/Cells#PriceCell' }, description: L('Leer lassen = „Preis auf Anfrage“', 'Пусто = «Цена по запросу»') } },
      ],
    },
    { name: 'title', type: 'text', required: true, localized: true, label: L('Titel', 'Заголовок'), admin: { placeholder: 'Videogastroskop Olympus GIF-H190' } },
    {
      name: 'photos', type: 'array', label: L('Fotos', 'Фото'), labels: { singular: L('Foto', 'Фото'), plural: L('Fotos', 'Фото') },
      admin: { description: L('Das erste Foto erscheint im Katalog. Reihenfolge per Ziehen ändern.', 'Первое фото показывается в каталоге. Порядок меняется перетаскиванием.'), initCollapsed: true,
        components: { RowLabel: '@/cms/admin/PhotoRowLabel#PhotoRowLabel' } },
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media', label: L('Bild', 'Изображение') },
        { name: 'legacy', type: 'text', label: L('Bestehendes Foto', 'Фото со старого сайта'),
          admin: { readOnly: true, condition: (_, sibling) => Boolean(sibling?.legacy), components: { Field: '@/cms/admin/LegacyImage#LegacyImage' } } },
      ],
    },
    {
      name: 'specs', type: 'array', label: L('Technische Daten', 'Технические данные'), labels: { singular: L('Angabe', 'Параметр'), plural: L('Angaben', 'Параметры') },
      admin: { initCollapsed: true, components: { RowLabel: '@/cms/admin/SpecRowLabel#SpecRowLabel' } },
      fields: [
        { type: 'row', fields: [
          { name: 'key', type: 'select', required: true, label: L('Angabe', 'Параметр'), options: opts(SPEC_KEYS), admin: { width: '40%' } },
          { name: 'values', type: 'text', localized: true, label: L('Werte', 'Значения'), admin: { width: '60%', description: L('Mehrere Werte mit „ · “ trennen, z. B. 9,8 mm · 1030 mm', 'Несколько значений разделять « · », напр. 9,8 мм · 1030 мм') } },
        ] },
      ],
    },
    { name: 'description', type: 'richText', localized: true, label: L('Beschreibung', 'Описание') },
    {
      name: 'accessories', type: 'array', localized: true, label: L('Zubehör (Lieferumfang)', 'Комплектация'), labels: { singular: L('Teil', 'Позиция'), plural: L('Teile', 'Позиции') },
      admin: { initCollapsed: true, components: { RowLabel: '@/cms/admin/AccRowLabel#AccRowLabel' } },
      fields: [
        { type: 'row', fields: [
          { name: 'name', type: 'text', required: true, label: L('Bezeichnung', 'Имя'), admin: { width: '50%' } },
          { name: 'description', type: 'text', label: L('Beschreibung', 'Описание'), admin: { width: '50%' } },
        ] },
        { name: 'image', type: 'upload', relationTo: 'media', label: L('Bild', 'Изображение') },
        { name: 'legacy', type: 'text', admin: { readOnly: true, condition: (_, sibling) => Boolean(sibling?.legacy), components: { Field: '@/cms/admin/LegacyImage#LegacyImage' } } },
      ],
    },
    // sidebar
    { name: 'hidden', type: 'checkbox', defaultValue: false, label: L('Auf der Website ausblenden', 'Скрыть на сайте'), admin: { position: 'sidebar', components: { Cell: '@/cms/admin/Cells#HiddenCell' }, description: L('Gerät bleibt gespeichert, ist aber nicht sichtbar (z. B. verkauft).', 'Аппарат остаётся в базе, но не виден на сайте (например, продан).') } },
    { name: 'slug', type: 'text', unique: true, index: true, label: 'Slug', admin: { position: 'sidebar', readOnly: true, description: L('Wird automatisch erzeugt.', 'Создаётся автоматически.') } },
    { name: 'pathDe', type: 'text', unique: true, index: true, label: L('Adresse DE', 'Адрес DE'), admin: { position: 'sidebar', description: L('Leer = automatisch. Beim Ändern wird die alte Adresse weitergeleitet.', 'Пусто = автоматически. При изменении старый адрес перенаправляется на новый.') } },
    { name: 'pathEn', type: 'text', unique: true, index: true, label: L('Adresse EN', 'Адрес EN'), admin: { position: 'sidebar' } },
  ],
};
