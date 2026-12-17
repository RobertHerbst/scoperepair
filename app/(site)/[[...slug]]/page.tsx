import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { S, SEO, img, tr, type Lang } from '@/lib/content';
import { findRedirect, getCatalog, initSettings } from '@/lib/cms';
import { allRoutes, altPath, legacyTarget, pathFromSlug, resolve, type Route } from '@/lib/routes';
import { INDEXABLE, SITE_URL } from '@/lib/site';
import { Home } from '@/components/pages/Home';
import { Catalog } from '@/components/pages/Catalog';
import { Product } from '@/components/pages/Product';
import { Ankauf, Anlagen, Legal, Leihgeraete, Rechner, Reparatur, UeberUns } from '@/components/pages/Service';
import { Kontakt, WizardBuy, WizardLoaner, WizardRepair } from '@/components/pages/Forms';

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = true; // unknown paths → 404 page / legacy redirects

export async function generateStaticParams() {
  return allRoutes(await getCatalog()).map((r) => ({ slug: r.path.split('/').filter(Boolean) }));
}

const BANNER: Record<string, string> = {
  index: 'hero-endoscopes', reparatur: 'banner-repair', leihgeraete: 'banner-pickup', 'reparatur-auftrag': 'banner-pickup',
  'leihgeraet-anfragen': 'banner-pickup', 'gebrauchte-endoskope': 'hero-endoscopes', ankauf: 'banner-buy', 'ankauf-anfrage': 'banner-buy',
  'endoskopie-anlagen': 'banner-systems', rechner: 'banner-calc', 'ueber-uns': 'banner-about', kontakt: 'banner-contact',
};

function pageTitle(r: Route): { title: string; description: string } {
  const live = SEO[r.path];
  if (live && live.title) return { title: live.title, description: live.description || '' };
  const lang = r.lang;
  if (r.kind === 'product') return { title: `${r.product.title[lang]} – scopeREPAIR`, description: '' };
  const P = S.P[r.id] || {};
  const title = S.legalTitles[r.id] ? tr(S.legalTitles[r.id], lang) : tr(P.title, lang);
  return { title: `${title} – scopeREPAIR`, description: tr(P.lead, lang) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolve(slug, await getCatalog());
  if (!r) return { title: 'scopeREPAIR', robots: { index: false } };
  const { title, description } = pageTitle(r);
  const ogImg = r.kind === 'product' && r.product.imgs[0] ? r.product.imgs[0]['1600'] : img(BANNER[r.id] || 'hero-endoscopes')?.['1600'];
  return {
    metadataBase: new URL(SITE_URL),
    title: { absolute: title },
    description: description || undefined,
    alternates: {
      canonical: r.path,
      languages: { de: altPath(r, 'de'), en: altPath(r, 'en'), 'x-default': altPath(r, 'de') },
    },
    robots: INDEXABLE ? { index: true, follow: true, 'max-image-preview': 'large' } : { index: false, follow: false },
    openGraph: { title, description: description || undefined, url: r.path, siteName: 'scopeREPAIR', locale: r.lang === 'de' ? 'de_DE' : 'en_US', type: 'website', images: ogImg ? [String(ogImg).split('?')[0]] : undefined },
    icons: { icon: '/img/Favicon_Scoperepair_neu_2024_transparent.png' },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const [catalog, settings] = await Promise.all([getCatalog(), initSettings()]);
  const r = resolve(slug, catalog);
  if (!r) {
    const target = (await findRedirect(pathFromSlug(slug))) || legacyTarget(slug, catalog);
    if (target) permanentRedirect(target);
    notFound();
  }
  const showPrices = settings.showPrices;
  const lang: Lang = r.lang;
  const all = catalog.filter((p) => !p.hidden);
  const endos = all.filter((p) => p.kind === 'endoscope');

  if (r.kind === 'product') {
    const p = r.product;
    const related = all.filter((x) => x.kind === p.kind && x.type === p.type && x.slug !== p.slug)
      .sort((a, b) => Number(a.brand !== p.brand) - Number(b.brand !== p.brand) || Number(!a.imgs.length) - Number(!b.imgs.length))
      .slice(0, 3);
    return <Product lang={lang} prod={p} related={related} showPrices={showPrices} />;
  }
  if (r.kind === 'category') {
    const items = r.cat === 'zubehoer' ? all.filter((p) => p.kind === 'other') : endos;
    return <Catalog lang={lang} items={items} cat={r.cat} showPrices={showPrices} />;
  }
  switch (r.id) {
    case 'index': return <Home lang={lang} endos={endos} showPrices={showPrices} />;
    case 'reparatur': return <Reparatur lang={lang} />;
    case 'reparatur-auftrag': return <WizardRepair lang={lang} />;
    case 'leihgeraete': return <Leihgeraete lang={lang} />;
    case 'leihgeraet-anfragen': return <WizardLoaner lang={lang} />;
    case 'gebrauchte-endoskope': return <Catalog lang={lang} items={endos} showPrices={showPrices} />;
    case 'ankauf': return <Ankauf lang={lang} />;
    case 'ankauf-anfrage': return <WizardBuy lang={lang} />;
    case 'endoskopie-anlagen': return <Anlagen lang={lang} systems={all.filter((p) => p.kind === 'system')} showPrices={showPrices} />;
    case 'rechner': return <Rechner lang={lang} />;
    case 'ueber-uns': return <UeberUns lang={lang} />;
    case 'kontakt': return <Kontakt lang={lang} />;
    default: return <Legal lang={lang} id={r.id} />;
  }
}
