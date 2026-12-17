'use client';
/* Readable list columns in the CMS */
export function PriceCell({ cellData }: { cellData?: number | null }) {
  return <span>{typeof cellData === 'number' ? cellData.toLocaleString('de-DE') + ' €' : <span style={{ opacity: 0.55 }}>auf Anfrage</span>}</span>;
}
export function HiddenCell({ cellData }: { cellData?: boolean | null }) {
  return cellData
    ? <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, background: '#fdecea', color: '#a1260d', fontSize: 12 }}>ausgeblendet</span>
    : <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, background: '#e8f4fb', color: '#0d6a9a', fontSize: 12 }}>sichtbar</span>;
}
export function StatusCell({ cellData }: { cellData?: string | null }) {
  const m: Record<string, [string, string, string]> = { new: ['Neu', '#e8f4fb', '#0d6a9a'], progress: ['In Bearbeitung', '#fff4e0', '#8a5a00'], done: ['Erledigt', '#eef1f3', '#4b5b66'] };
  const [l, bg, fg] = m[cellData || 'new'] || m.new;
  return <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, background: bg, color: fg, fontSize: 12, fontWeight: 600 }}>{l}</span>;
}
