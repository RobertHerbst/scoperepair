import type { Payload } from 'payload';

/* Everything the dashboard shows, in one shape for real data and for the demo. */
export type OpenInquiry = {
  id: string | number; type: string; subject: string; who: string;
  phone?: string; email?: string; createdAt: string; mailed: boolean;
};
export type DashboardData = {
  demo: boolean;
  open: OpenInquiry[]; newCount: number; overdueCount: number; progressCount: number;
  last30: number; prev30: number; responseHours: number | null;
  byType: { type: string; now: number; before: number }[];
  weeks: { start: string; count: number }[];
  top: { model: string; brand: string; title: string; href: string; count: number }[];
  catalog: { onSite: number; hidden: number; noPrice: number; noPhoto: number; noEn: number };
  recent: { id: string | number; model: string; brand: string; updatedAt: string }[];
  site: { showPrices: boolean; announcement: string; mailOn: boolean; lastMailed: string | null; indexed: boolean };
};

export const TYPE_ORDER = ['repair', 'product', 'loaner', 'buy', 'callback', 'contact', 'other'];
const DAY = 864e5;

function weekStart(d: Date) {
  const x = new Date(d); x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // Monday
  return x;
}
function twelveWeeks(now: Date) {
  const first = weekStart(new Date(now.getTime() - 11 * 7 * DAY));
  return Array.from({ length: 12 }, (_, i) => new Date(first.getTime() + i * 7 * DAY));
}
const pathOf = (page: string) => { try { return new URL(page, 'https://x').pathname.replace(/\/?$/, '/'); } catch { return page; } };

export async function loadReal(payload: Payload): Promise<DashboardData> {
  const now = new Date();
  const since60 = new Date(now.getTime() - 60 * DAY);
  const since12w = twelveWeeks(now)[0];
  const from = since60 < since12w ? since60 : since12w;

  const [inq, open, progress, products, settings] = await Promise.all([
    payload.find({ collection: 'inquiries', where: { createdAt: { greater_than_equal: from.toISOString() } }, pagination: false, depth: 0,
      select: { type: true, createdAt: true, updatedAt: true, status: true, page: true, mailed: true } as never }),
    payload.find({ collection: 'inquiries', where: { status: { equals: 'new' } }, sort: 'createdAt', limit: 8, depth: 0 }),
    payload.count({ collection: 'inquiries', where: { status: { equals: 'progress' } } }),
    payload.find({ collection: 'products', pagination: false, depth: 0, locale: 'all',
      select: { model: true, brand: true, hidden: true, price: true, photos: true, title: true, pathDe: true, updatedAt: true } as never }),
    payload.findGlobal({ slug: 'settings', depth: 0, locale: 'de' }).catch(() => null),
  ]);

  type I = { type: string; createdAt: string; updatedAt: string; status: string; page?: string; mailed?: boolean };
  const docs = inq.docs as unknown as I[];
  const t = (d: I) => new Date(d.createdAt).getTime();
  const in30 = docs.filter((d) => t(d) >= now.getTime() - 30 * DAY);
  const in60 = docs.filter((d) => t(d) < now.getTime() - 30 * DAY && t(d) >= now.getTime() - 60 * DAY);

  const byType = TYPE_ORDER.map((type) => ({ type, now: in30.filter((d) => d.type === type).length, before: in60.filter((d) => d.type === type).length }))
    .filter((r) => r.now || r.before);

  const ws = twelveWeeks(now);
  const weeks = ws.map((s, i) => {
    const e = i + 1 < ws.length ? ws[i + 1].getTime() : Infinity;
    return { start: s.toISOString(), count: docs.filter((d) => t(d) >= s.getTime() && t(d) < e).length };
  });

  // Response time ≈ time until a new inquiry was first touched (its last update while not "new")
  const answered = docs.filter((d) => d.status !== 'new');
  const responseHours = answered.length
    ? answered.reduce((a, d) => a + (new Date(d.updatedAt).getTime() - t(d)), 0) / answered.length / 36e5 : null;

  type P = { id: string | number; model: string; brand: string; hidden?: boolean; price?: number | null; photos?: unknown[];
    title?: Record<string, string | null> | null; pathDe?: string; updatedAt: string };
  const ps = products.docs as unknown as P[];
  const byPath = new Map(ps.filter((p) => p.pathDe).map((p) => [p.pathDe!, p]));
  const counts = new Map<P, number>();
  for (const d of in30) if (d.type === 'product' && d.page) {
    const p = byPath.get(pathOf(d.page)); if (p) counts.set(p, (counts.get(p) || 0) + 1);
  }
  const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([p, count]) => ({ model: p.model, brand: p.brand, title: p.title?.de || p.model, href: `/admin/collections/products/${p.id}`, count }));

  const visible = ps.filter((p) => !p.hidden);
  const recent = [...ps].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5)
    .map((p) => ({ id: p.id, model: p.model, brand: p.brand, updatedAt: p.updatedAt }));

  const lastMailed = docs.filter((d) => d.mailed).sort((a, b) => t(b) - t(a))[0]?.createdAt ?? null;
  const s = settings as { showPrices?: boolean; announcement?: string } | null;

  return {
    demo: false,
    open: (open.docs as unknown as (OpenInquiry & { name?: string; company?: string })[]).map((d) => ({
      id: d.id, type: d.type, subject: d.subject || '', who: [d.company, d.name].filter(Boolean).join(' · '),
      phone: d.phone || undefined, email: d.email || undefined, createdAt: d.createdAt, mailed: Boolean(d.mailed),
    })),
    newCount: open.totalDocs,
    overdueCount: (await payload.count({ collection: 'inquiries', where: { and: [{ status: { equals: 'new' } }, { createdAt: { less_than: new Date(now.getTime() - DAY).toISOString() } }] } })).totalDocs,
    progressCount: progress.totalDocs,
    last30: in30.length, prev30: in60.length, responseHours,
    byType, weeks, top,
    catalog: {
      onSite: visible.length, hidden: ps.length - visible.length,
      noPrice: visible.filter((p) => p.price == null).length,
      noPhoto: visible.filter((p) => !p.photos?.length).length,
      noEn: visible.filter((p) => !p.title?.en).length,
    },
    recent,
    site: {
      showPrices: s?.showPrices !== false, announcement: s?.announcement || '',
      mailOn: Boolean(process.env.RESEND_API_KEY && process.env.MAIL_TO), lastMailed,
      indexed: process.env.SITE_INDEX === '1',
    },
  };
}

/* Invented data for the "how it could look" view. Real catalogue models are used so links work. */
export function demoFrom(real: DashboardData, ps: { id: string | number; model: string; brand: string; title: string }[]): DashboardData {
  const now = Date.now();
  const ago = (min: number) => new Date(now - min * 6e4).toISOString();
  const find = (m: string) => ps.find((p) => p.model === m);
  const ws = twelveWeeks(new Date());
  const perWeek = [8, 10, 9, 11, 13, 14, 15, 16, 17, 20, 19, 18];
  const topModels: [string, number][] = [['GIF-H190', 6], ['CF-H190L', 4], ['EG-2990i', 3], ['EG-760R', 3], ['BF-H190', 2]];
  return {
    demo: true,
    open: [
      { id: 'd1', type: 'callback', subject: 'Rückruf erbeten: Angebot Reparatur Koloskop', who: 'Gastro-Praxis Neumann & Kollegen · Dr. A. Neumann', phone: '+49 6151 000000', createdAt: ago(38), mailed: true },
      { id: 'd2', type: 'repair', subject: 'Abholauftrag: Olympus GIF-H190, Abwinkelung schwergängig', who: 'Endoskopiezentrum Rhein-Main · S. Krämer', email: 'endoskopie@example.de', createdAt: ago(130), mailed: true },
      { id: 'd3', type: 'product', subject: 'Kaufanfrage: Videogastroskop Pentax EG-2990i', who: 'MVZ Am Stadtpark · Dr. J. Hoffmann', email: 'praxis@example.de', createdAt: ago(310), mailed: true },
      { id: 'd4', type: 'loaner', subject: 'Leihgerät für 2 Wochen: Bronchoskop', who: 'Kreisklinik Waldbach · Pneumologie', phone: '+49 6021 000000', createdAt: ago(520), mailed: true },
      { id: 'd5', type: 'buy', subject: 'Ankauf: 3 Fujinon-Gastroskope, Serie 500', who: 'Tierklinik Hofheim · M. Becker', email: 'info@example.de', createdAt: ago(27 * 60), mailed: true },
      { id: 'd6', type: 'contact', subject: 'Frage zu Wartungsvertrag für 6 Endoskope', who: 'Praxisklinik Südhessen · Verwaltung', email: 'verwaltung@example.de', createdAt: ago(49 * 60), mailed: true },
    ],
    newCount: 7, overdueCount: 2, progressCount: 5,
    last30: 74, prev30: 58, responseHours: 3.2,
    byType: [
      { type: 'repair', now: 31, before: 22 }, { type: 'product', now: 18, before: 12 }, { type: 'loaner', now: 9, before: 8 },
      { type: 'buy', now: 7, before: 5 }, { type: 'callback', now: 5, before: 7 }, { type: 'contact', now: 4, before: 4 },
    ],
    weeks: ws.map((s, i) => ({ start: s.toISOString(), count: perWeek[i] })),
    top: topModels.flatMap(([m, count]) => {
      const p = find(m); return p ? [{ model: p.model, brand: p.brand, title: p.title, href: `/admin/collections/products/${p.id}`, count }] : [];
    }),
    catalog: { onSite: 164, hidden: 11, noPrice: 14, noPhoto: 0, noEn: 0 },
    recent: real.recent.map((r, i) => ({ ...r, updatedAt: ago([55, 190, 26 * 60, 50 * 60, 75 * 60][i] ?? 90 * 60) })),
    site: { showPrices: true, announcement: 'Zwischen den Jahren erreichbar: 27.–30.12., 9–15 Uhr', mailOn: true, lastMailed: ago(38), indexed: true },
  };
}
