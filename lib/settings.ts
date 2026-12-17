/**
 * Site settings. Until the CMS (Neon) is connected they come from defaults;
 * later the admin area edits them (contacts, "Preise anzeigen", announcement bar).
 */
export type Settings = { showPrices: boolean; announcement: { de: string; en: string } };

export async function getSettings(): Promise<Settings> {
  return { showPrices: true, announcement: { de: '', en: '' } };
}
