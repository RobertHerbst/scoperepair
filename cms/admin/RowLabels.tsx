'use client';
import { useRowLabel, useTranslation } from '@payloadcms/ui';

const useRu = () => useTranslation().i18n.language === 'ru';

export function PhotoRowLabel() {
  const ru = useRu();
  const { data, rowNumber } = useRowLabel<{ legacy?: string; image?: unknown }>();
  const n = (rowNumber ?? 0) + 1;
  const thumb = data?.legacy && !data?.image ? data.legacy.replace('-960.webp', '-480.webp') : '';
  const first = ru ? 'Фото 1 (в каталоге)' : 'Foto 1 (Katalogbild)';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      {thumb ? <img src={thumb} alt="" style={{ width: 44, height: 32, objectFit: 'cover', borderRadius: 4 }} /> : null}
      {n === 1 ? first : `${ru ? 'Фото' : 'Foto'} ${n}`}{data?.image ? (ru ? ' · новое фото' : ' · neues Foto') : ''}
    </span>
  );
}

const SPEC: Record<string, [string, string]> = {
  Einführschlauch: ['Einführungsschlauch', 'Вводная трубка'], Arbeitskanal: ['Arbeitskanal', 'Рабочий канал'], Abwinkelung: ['Abwinkelung', 'Изгиб'],
  'Optisches System': ['Optisches System', 'Оптическая система'], Kompatibilität: ['Kompatibilität', 'Совместимость'], Lieferumfang: ['Lieferumfang', 'Комплект поставки'], Sonstiges: ['Sonstiges', 'Прочее'],
};
export function SpecRowLabel() {
  const ru = useRu();
  const { data } = useRowLabel<{ key?: string; values?: string }>();
  const name = data?.key && SPEC[data.key] ? SPEC[data.key][ru ? 1 : 0] : ru ? 'Параметр' : 'Angabe';
  return <span>{name}{data?.values ? `: ${data.values}` : ''}</span>;
}

export function AccRowLabel() {
  const ru = useRu();
  const { data, rowNumber } = useRowLabel<{ name?: string }>();
  return <span>{data?.name || `${ru ? 'Позиция' : 'Teil'} ${(rowNumber ?? 0) + 1}`}</span>;
}
