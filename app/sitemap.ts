import type { MetadataRoute } from 'next';
import { allRoutes, altPath } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return allRoutes()
    .filter((r) => r.kind !== 'product' || !r.product.hidden)
    .map((r) => ({
      url: SITE_URL + r.path,
      changeFrequency: r.kind === 'product' ? 'weekly' : 'monthly',
      priority: r.kind === 'page' && r.id === 'index' ? 1 : r.kind === 'product' ? 0.6 : 0.8,
      alternates: { languages: { de: SITE_URL + altPath(r, 'de'), en: SITE_URL + altPath(r, 'en') } },
    }));
}
