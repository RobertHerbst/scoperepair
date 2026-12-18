'use client';
import { useTranslation } from '@payloadcms/ui';

/* Readable list columns in the CMS (German / Russian interface) */
const useRu = () => useTranslation().i18n.language === 'ru';
// colours come from the admin theme (cms/theme/*.css), fallbacks for safety
const badge = (bg: string, fg: string) => ({ display: 'inline-block', padding: '2px 8px', borderRadius: 'var(--style-radius-s)', background: bg, color: fg, fontSize: 12, fontWeight: 600 });

export function PriceCell({ cellData }: { cellData?: number | null }) {
  const ru = useRu();
  return <span>{typeof cellData === 'number' ? cellData.toLocaleString('de-DE') + ' €' : <span style={{ opacity: 0.55 }}>{ru ? 'по запросу' : 'auf Anfrage'}</span>}</span>;
}
export function HiddenCell({ cellData }: { cellData?: boolean | null }) {
  const ru = useRu();
  return cellData
    ? <span style={badge('var(--badge-off-bg, #fdecea)', 'var(--badge-off-fg, #a1260d)')}>{ru ? 'скрыт' : 'ausgeblendet'}</span>
    : <span style={badge('var(--badge-ok-bg, #e8f4fb)', 'var(--badge-ok-fg, #0d6a9a)')}>{ru ? 'на сайте' : 'sichtbar'}</span>;
}
export function StatusCell({ cellData }: { cellData?: string | null }) {
  const ru = useRu();
  const m: Record<string, [string, string, string, string]> = {
    new: ['Neu', 'Новая', 'var(--badge-ok-bg, #e8f4fb)', 'var(--badge-ok-fg, #0d6a9a)'], progress: ['In Bearbeitung', 'В работе', 'var(--badge-mid-bg, #fff4e0)', 'var(--badge-mid-fg, #8a5a00)'], done: ['Erledigt', 'Закрыта', 'var(--badge-done-bg, #eef1f3)', 'var(--badge-done-fg, #4b5b66)'],
  };
  const [de, r, bg, fg] = m[cellData || 'new'] || m.new;
  return <span style={badge(bg, fg)}>{ru ? r : de}</span>;
}
