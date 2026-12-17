'use client';
import { useRowLabel } from '@payloadcms/ui';

export function PhotoRowLabel() {
  const { data, rowNumber } = useRowLabel<{ legacy?: string; image?: unknown }>();
  const n = (rowNumber ?? 0) + 1;
  const thumb = data?.legacy && !data?.image ? data.legacy.replace('-960.webp', '-480.webp') : '';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      {thumb ? <img src={thumb} alt="" style={{ width: 44, height: 32, objectFit: 'cover', borderRadius: 4 }} /> : null}
      {n === 1 ? 'Foto 1 (Katalogbild)' : `Foto ${n}`}{data?.image ? ' · neues Foto' : ''}
    </span>
  );
}

const SPEC: Record<string, string> = { Einführschlauch: 'Einführungsschlauch', Arbeitskanal: 'Arbeitskanal', Abwinkelung: 'Abwinkelung', 'Optisches System': 'Optisches System', Kompatibilität: 'Kompatibilität', Lieferumfang: 'Lieferumfang', Sonstiges: 'Sonstiges' };
export function SpecRowLabel() {
  const { data } = useRowLabel<{ key?: string; values?: string }>();
  return <span>{(data?.key && SPEC[data.key]) || 'Angabe'}{data?.values ? `: ${data.values}` : ''}</span>;
}

export function AccRowLabel() {
  const { data, rowNumber } = useRowLabel<{ name?: string }>();
  return <span>{data?.name || `Teil ${(rowNumber ?? 0) + 1}`}</span>;
}
