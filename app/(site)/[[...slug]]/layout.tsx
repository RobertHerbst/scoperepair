import type { ReactNode } from 'react';
import '@/styles/fonts.css';
import '@/styles/v1.css';
import '@/styles/site.css';
import { Cookie, Footer, Header, i18nScript } from '@/components/Shell';
import { Preloader } from '@/components/Preloader';
import { ProtoScript } from '@/components/ProtoScript';
import { t } from '@/lib/content';
import { getCatalog, initSettings } from '@/lib/cms';
import { altPath, langOf, resolve } from '@/lib/routes';

export default async function SiteLayout({ children, params }: { children: ReactNode; params: Promise<{ slug?: string[] }> }) {
  const { slug } = await params;
  const [catalog, settings] = await Promise.all([getCatalog(), initSettings()]);
  const route = resolve(slug, catalog);
  const lang = route ? route.lang : langOf(slug);
  const page = route ? route.id : 'notfound';
  const alt = route ? { de: altPath(route, 'de'), en: altPath(route, 'en') } : { de: '/', en: '/en/' };
  return (
    <html lang={lang}>
      <head>
        <link rel="preload" href="/static/fonts/barlow-latin-600-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');" }} />
      </head>
      <body data-page={page}>
        <Preloader />
        <a className="skip" href="#main">{t('skip', lang)}</a>
        <Header lang={lang} page={page} alt={alt} announcement={settings.announcement[lang]} />
        <main id="main">{children}</main>
        <Footer lang={lang} />
        <Cookie lang={lang} />
        <div className="toasts" data-toasts="" aria-live="polite" />
        <script dangerouslySetInnerHTML={{ __html: i18nScript(lang) }} />
        <ProtoScript />
      </body>
    </html>
  );
}
