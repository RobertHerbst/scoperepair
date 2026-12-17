'use client';
import { useField, useTranslation } from '@payloadcms/ui';

/** Preview of a photo that came over from the old site (static file, not in the media library). */
export function LegacyImage({ path }: { path: string }) {
  const { value } = useField<string>({ path });
  const ru = useTranslation().i18n.language === 'ru';
  if (!value) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '4px 0 12px' }}>
      <img src={value.replace('-960.webp', '-480.webp')} alt="" style={{ width: 120, height: 90, objectFit: 'cover', borderRadius: 6, background: '#eef3f8' }} />
      <span style={{ fontSize: 13, opacity: 0.7 }}>{ru ? 'Фото со старого сайта. Чтобы заменить, выберите выше новое изображение или удалите строку.' : 'Foto von der bisherigen Website. Zum Ersetzen oben ein neues Bild wählen oder die Zeile löschen.'}</span>
    </div>
  );
}
