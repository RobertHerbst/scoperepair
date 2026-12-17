import type { MetadataRoute } from 'next';
import { allRoutes, altPath } from '@/lib/routes';
import { getCatalog } from '@/lib/cms';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return allRoutes(await getCatalog())
    .map((r) => ({
      url: SITE_URL + r.path,
      changeFrequency: r.kind === 'product' ? 'weekly' : 'monthly',
      priority: r.kind === 'page' && r.id === 'index' ? 1 : r.kind === 'product' ? 0.6 : 0.8,
      alternates: { languages: { de: SITE_URL + altPath(r, 'de'), en: SITE_URL + altPath(r, 'en') } },
    }));
}
