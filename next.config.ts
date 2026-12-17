import type { NextConfig } from 'next';
import { withPayload } from '@payloadcms/next/withPayload';

const INDEXABLE = process.env.SITE_INDEX === '1';

const config: NextConfig = {
  trailingSlash: true, // like the live WordPress site
  skipTrailingSlashRedirect: true, // handled in proxy.ts, so /admin and /api keep Payload's URLs
  poweredByHeader: false,
  async redirects() {
    return [
      // live: /en/ redirected to this WordPress page; the English home is /en/ now
      { source: '/en/scoperepair-english/', destination: '/en/', statusCode: 301 },
      // old WordPress feeds and archives
      { source: '/feed/', destination: '/', statusCode: 301 },
      { source: '/en/feed/', destination: '/en/', statusCode: 301 },
      { source: '/sitemap_index.xml', destination: '/sitemap.xml', statusCode: 301 },
      { source: '/:type(page|endoskop|prozessor|zubehoer)-sitemap:n(\\d*).xml', destination: '/sitemap.xml', statusCode: 301 },
    ];
  },
  async headers() {
    const h = [
      { source: '/img/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
      { source: '/static/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
    if (!INDEXABLE) h.push({ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] });
    return h;
  },
};

export default withPayload(config, { devBundleServerPackages: false });
