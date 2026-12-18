import type { Payload } from 'payload';
import { Gutter } from '@payloadcms/ui';
import { INQUIRY_TYPES } from '@/cms/collections/Inquiries';
import { loadReal, demoFrom, type DashboardData } from './data';
import { TEXTS, type Lang, type Texts } from './i18n';
import { InquiryActions } from './InquiryActions';

type Props = {
  payload: Payload;
  i18n: { language: string };
  searchParams?: Record<string, string | string[] | undefined>;
};

const DEMO_MODELS = ['GIF-H190', 'CF-H190L', 'EG-2990i', 'EG-760R', 'BF-H190'];
const DAY = 864e5;

/* scopeREPAIR CMS start page. ?view=demo shows invented data ("how it could look"). */
export async function Dashboard({ payload, i18n, searchParams }: Props) {
  const lang: Lang = i18n.language === 'ru' ? 'ru' : 'de';
  const T = TEXTS[lang];
  const demo = searchParams?.view === 'demo';
  const real = await loadReal(payload);
  let d: DashboardData = real;
  if (demo) {
    const ps = await payload.find({ collection: 'products', where: { model: { in: DEMO_MODELS } }, depth: 0, locale: 'de', limit: 20,
      select: { model: true, brand: true, title: true } as never });
    d = demoFrom(real, (ps.docs as unknown as { id: string; model: string; brand: string; title: string }[]));
  }
  const loc = lang === 'ru' ? 'ru-RU' : 'de-DE';
  const typeLabel = (t: string) => INQUIRY_TYPES.find((x) => x.value === t)?.label[lang] ?? t;
  const pct = d.prev30 ? Math.round(((d.last30 - d.prev30) / d.prev30) * 100) : null;

  return (
    <Gutter className={`sr-dash${demo ? ' sr-dash--demo' : ''}`}>
      <header className="sr-dash__head">
        <h1 className="sr-dash__title">{T.title}</h1>
        <nav className="sr-seg" aria-label="Ansicht">
          <a className={`sr-seg__item${demo ? '' : ' is-active'}`} href="/admin" aria-current={demo ? undefined : 'page'}>{T.modeReal}</a>
          <a className={`sr-seg__item${demo ? ' is-active' : ''}`} href="/admin?view=demo" aria-current={demo ? 'page' : undefined}>{T.modeDemo}</a>
        </nav>
      </header>
      {demo && <p className="sr-dash__note">{T.demoNote}</p>}

      <section className="sr-kpis">
        <Kpi label={T.kpiNew} value={d.newCount} hint={T.kpiNewHint(d.overdueCount, d.newCount)} warn={d.overdueCount > 0} href="/admin/collections/inquiries?where[status][equals]=new" />
        <Kpi label={T.kpiProgress} value={d.progressCount} href="/admin/collections/inquiries?where[status][equals]=progress" />
        <Kpi label={T.kpi30} value={d.last30} hint={T.kpi30Hint(pct)} />
        <Kpi label={T.kpiResponse} value={d.responseHours === null ? '—' : T.hours(d.responseHours)} hint={T.kpiResponseHint} />
      </section>

      <section className="sr-grid sr-grid--2-1">
        <Card title={T.waiting} link={{ href: '/admin/collections/inquiries', label: T.allInquiries }}>
          {d.open.length ? (
            <ul className="sr-inbox">
              {d.open.map((q) => {
                const overdue = Date.now() - new Date(q.createdAt).getTime() > DAY;
                const Row = demo ? 'div' : 'a';
                return (
                  <li key={q.id} className={`sr-inbox__item${overdue ? ' is-overdue' : ''}`}>
                    <Row className="sr-inbox__main" {...(demo ? {} : { href: `/admin/collections/inquiries/${q.id}` })}>
                      <span className="sr-badge">{typeLabel(q.type)}</span>
                      <span className="sr-inbox__subject">{q.subject}</span>
                    </Row>
                    <div className="sr-inbox__meta">
                      <span className={`sr-inbox__age${overdue ? ' is-overdue' : ''}`}>{relTime(q.createdAt, lang)}{overdue ? ` · ${T.overdue}` : ''}</span>
                      {q.who && <span className="sr-inbox__who">{q.who}</span>}
                      {!q.mailed && <span className="sr-inbox__warn">{T.notMailed}</span>}
                      <span className="sr-inbox__contact">
                        {q.phone && <a href={`tel:${q.phone.replace(/\s/g, '')}`}>{q.phone}</a>}
                        {q.email && <a href={`mailto:${q.email}`}>{q.email}</a>}
                      </span>
                    </div>
                    <InquiryActions id={q.id} demo={demo} labels={{ progress: T.toProgress, done: T.toDone }} />
                  </li>
                );
              })}
            </ul>
          ) : <p className="sr-empty">{T.waitingEmpty}</p>}
        </Card>

        <Card title={T.byType} hint={T.byTypeHint}>
          {d.byType.length ? <TypeBars rows={d.byType} label={typeLabel} /> : <p className="sr-empty">—</p>}
        </Card>
      </section>

      <section className="sr-grid sr-grid--2-1">
        <Card title={T.perWeek} hint={T.perWeekHint}>
          <WeekChart weeks={d.weeks} loc={loc} T={T} />
        </Card>
        <Card title={T.top} hint={T.topHint}>
          {d.top.length ? (
            <ol className="sr-top">
              {d.top.map((p) => (
                <li key={p.href}>
                  <a href={p.href}><span className="sr-top__model">{name(p.brand, p.model)}</span><span className="sr-top__title">{p.title}</span></a>
                  <span className="sr-top__count">{p.count}</span>
                </li>
              ))}
            </ol>
          ) : <p className="sr-empty">{T.topEmpty}</p>}
        </Card>
      </section>

      <section className="sr-grid sr-grid--3">
        <Card title={T.catalog}>
          <div className="sr-stats">
            <Stat value={d.catalog.onSite} label={T.onSite} href="/admin/collections/products?where[hidden][equals]=false" />
            <Stat value={d.catalog.hidden} label={T.hidden} href="/admin/collections/products?where[hidden][equals]=true" />
            <Stat value={d.catalog.noPrice} label={T.noPrice} href="/admin/collections/products?where[and][0][hidden][equals]=false&where[and][1][price][exists]=false" />
            <Stat value={d.catalog.noPhoto} label={T.noPhoto} />
            <Stat value={d.catalog.noEn} label={T.noEn} />
          </div>
          <h3 className="sr-sub">{T.recent}</h3>
          <ul className="sr-list">
            {d.recent.map((p) => (
              <li key={p.id}><a href={`/admin/collections/products/${p.id}`}>{name(p.brand, p.model)}</a><span>{relTime(p.updatedAt, lang)}</span></li>
            ))}
          </ul>
        </Card>
        <Card title={T.site}>
          <ul className="sr-status">
            <Status ok={d.site.showPrices} label={T.prices} value={d.site.showPrices ? T.pricesOn : T.pricesOff} neutral />
            <Status ok={Boolean(d.site.announcement)} label={T.banner} value={d.site.announcement ? `„${d.site.announcement}“` : T.bannerOff} neutral />
            <Status ok={d.site.mailOn} label={T.mail} value={d.site.mailOn ? (d.site.lastMailed ? `${T.mailOn}, ${T.mailLast(relTime(d.site.lastMailed, lang))}` : T.mailOn) : T.mailOff} />
            <Status ok={d.site.indexed} label={T.google} value={d.site.indexed ? T.googleOn : T.googleOff} neutral={!d.site.indexed} />
          </ul>
        </Card>
        <Card title={T.actions}>
          <div className="sr-actions">
            <a className="sr-btn sr-btn--primary" href="/admin/collections/products/create">+ {T.addDevice}</a>
            <a className="sr-btn sr-btn--outline" href="/admin/globals/settings">{T.editBanner}</a>
            <a className="sr-btn sr-btn--outline" href="/admin/collections/inquiries">{T.allInquiries}</a>
            <a className="sr-btn sr-btn--outline" href="/" target="_blank" rel="noreferrer">{T.openSite} ↗</a>
          </div>
        </Card>
      </section>
    </Gutter>
  );
}

/* ---------- pieces ---------- */
function Card({ title, hint, link, children }: { title: string; hint?: string; link?: { href: string; label: string }; children: React.ReactNode }) {
  return (
    <div className="sr-card">
      <div className="sr-card__head">
        <div><h2 className="sr-card__title">{title}</h2>{hint && <p className="sr-card__hint">{hint}</p>}</div>
        {link && <a className="sr-card__link" href={link.href}>{link.label} →</a>}
      </div>
      {children}
    </div>
  );
}
function Kpi({ label, value, hint, warn, href }: { label: string; value: number | string; hint?: string; warn?: boolean; href?: string }) {
  const body = (<><span className="sr-kpi__label">{label}</span><span className="sr-kpi__value">{value}</span>{hint && <span className={`sr-kpi__hint${warn ? ' is-warn' : ''}`}>{hint}</span>}</>);
  return href ? <a className="sr-kpi sr-card" href={href}>{body}</a> : <div className="sr-kpi sr-card">{body}</div>;
}
function Stat({ value, label, href }: { value: number; label: string; href?: string }) {
  const body = (<><span className="sr-stat__value">{value}</span><span className="sr-stat__label">{label}</span></>);
  return href ? <a className="sr-stat" href={href}>{body}</a> : <div className="sr-stat">{body}</div>;
}
function Status({ ok, label, value, neutral }: { ok: boolean; label: string; value: string; neutral?: boolean }) {
  const state = ok ? 'ok' : neutral ? 'off' : 'warn';
  return (
    <li className={`sr-status__item is-${state}`}>
      <span className="sr-status__icon" aria-hidden>{ok ? '✓' : neutral ? '–' : '!'}</span>
      <span className="sr-status__label">{label}</span>
      <span className="sr-status__value">{value}</span>
    </li>
  );
}
function TypeBars({ rows, label }: { rows: { type: string; now: number; before: number }[]; label: (t: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.now));
  return (
    <ul className="sr-bars">
      {rows.map((r) => {
        const diff = r.now - r.before;
        return (
          <li key={r.type} title={`${label(r.type)}: ${r.now} (${r.before})`}>
            <span className="sr-bars__label">{label(r.type)}</span>
            <span className="sr-bars__track"><span className="sr-bars__fill" style={{ width: `${(r.now / max) * 100}%` }} /></span>
            <span className="sr-bars__value">{r.now}</span>
            <span className="sr-bars__diff">{diff === 0 ? '±0' : diff > 0 ? `▲ ${diff}` : `▼ ${-diff}`}</span>
          </li>
        );
      })}
    </ul>
  );
}
function WeekChart({ weeks, loc, T }: { weeks: { start: string; count: number }[]; loc: string; T: Texts }) {
  const W = 640, H = 250, L = 28, B = 22, top = 8;
  const max = Math.max(4, ...weeks.map((w) => w.count));
  const step = Math.ceil(max / 4);
  const yMax = step * 4;
  const slot = (W - L) / weeks.length, bw = Math.min(28, slot * 0.56);
  const y = (v: number) => top + (H - top - B) * (1 - v / yMax);
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(loc, { day: '2-digit', month: '2-digit', timeZone: 'Europe/Berlin' });
  return (
    <svg className="sr-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={T.perWeek}>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <line x1={L} x2={W} y1={y(i * step)} y2={y(i * step)} className={i ? 'sr-chart__grid' : 'sr-chart__base'} />
          <text x={L - 8} y={y(i * step) + 4} className="sr-chart__axis" textAnchor="end">{i * step}</text>
        </g>
      ))}
      {weeks.map((w, i) => {
        const x = L + i * slot + (slot - bw) / 2, h = y(0) - y(w.count), r = Math.min(4, h);
        return (
          <g key={w.start} className="sr-chart__mark">
            <title>{`${T.weekOf(fmt(w.start))}: ${T.inquiries(w.count)}`}</title>
            <rect x={L + i * slot} y={top} width={slot} height={H - top - B} fill="transparent" />
            {w.count > 0 && <path className="sr-chart__bar" d={`M${x},${y(0)} V${y(w.count) + r} Q${x},${y(w.count)} ${x + r},${y(w.count)} H${x + bw - r} Q${x + bw},${y(w.count)} ${x + bw},${y(w.count) + r} V${y(0)} Z`} />}
            {i === weeks.length - 1 && w.count > 0 && <text x={x + bw / 2} y={y(w.count) - 6} textAnchor="middle" className="sr-chart__value">{w.count}</text>}
            {i % 3 === 0 && <text x={x + bw / 2} y={H - 6} textAnchor="middle" className="sr-chart__axis">{fmt(w.start)}</text>}
          </g>
        );
      })}
    </svg>
  );
}
/* "Pentax EPK-i7010 HD+ Prozessor / Lichtquelle" already carries the brand */
function name(brand: string, model: string) {
  return model.toLowerCase().startsWith(brand.toLowerCase()) ? model : `${brand} ${model}`;
}
function relTime(iso: string, lang: Lang) {
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto', style: 'short' });
  const min = Math.round((new Date(iso).getTime() - Date.now()) / 6e4);
  if (Math.abs(min) < 60) return rtf.format(min, 'minute');
  const h = Math.round(min / 60);
  if (Math.abs(h) < 24) return rtf.format(h, 'hour');
  return rtf.format(Math.round(h / 24), 'day');
}
