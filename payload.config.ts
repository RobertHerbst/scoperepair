import path from 'path';
import { fileURLToPath } from 'url';
import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { BoldFeature, FixedToolbarFeature, HeadingFeature, InlineToolbarFeature, ItalicFeature, LinkFeature, OrderedListFeature, ParagraphFeature, UnorderedListFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import { de } from '@payloadcms/translations/languages/de';
import { ru } from '@payloadcms/translations/languages/ru';
import sharp from 'sharp';

import { Users } from './cms/collections/Users';
import { Media, InquiryFiles } from './cms/collections/Media';
import { Products } from './cms/collections/Products';
import { Inquiries } from './cms/collections/Inquiries';
import { Redirects } from './cms/collections/Redirects';
import { Settings } from './cms/collections/Settings';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || undefined,
  secret: process.env.PAYLOAD_SECRET || process.env.AUTH_SECRET || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
    meta: { titleSuffix: ' – scopeREPAIR CMS', icons: [{ rel: 'icon', url: '/img/Favicon_Scoperepair_neu_2024_transparent.png' }], robots: 'noindex, nofollow' },
    dateFormat: 'dd.MM.yyyy HH:mm',
    avatar: 'default', // no Gravatar requests (GDPR)
    components: {
      graphics: { Logo: '@/cms/admin/Brand#Logo', Icon: '@/cms/admin/Brand#Icon' },
      views: { dashboard: { Component: '@/cms/admin/dashboard/Dashboard#Dashboard' } },
      beforeNavLinks: ['@/cms/admin/NavDashboard#NavDashboard'],
    },
  },
  // interface language per user (Konto → Sprache): German for the client, Russian for Alex
  i18n: {
    supportedLanguages: { de, ru },
    fallbackLanguage: 'de',
    // the header switch changes the website content language, not the interface
    translations: { de: { general: { locale: 'Inhaltssprache' } }, ru: { general: { locale: 'Язык контента' } } },
  },
  localization: {
    // content languages of the website (not the interface language)
    locales: [{ code: 'de', label: { de: 'Deutsch', ru: 'Немецкий (DE)' } }, { code: 'en', label: { de: 'Englisch', ru: 'Английский (EN)' } }],
    defaultLocale: 'de',
    fallback: true,
  },
  collections: [Inquiries, Products, Media, InquiryFiles, Redirects, Users],
  globals: [Settings],
  // deliberately small toolbar: headings, paragraphs, bold/italic, lists, links
  editor: lexicalEditor({
    features: () => [ParagraphFeature(), HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }), BoldFeature(), ItalicFeature(),
      UnorderedListFeature(), OrderedListFeature(), LinkFeature(), FixedToolbarFeature(), InlineToolbarFeature()],
  }),
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || process.env.POSTGRES_URL || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
    push: false,
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: { disablePayloadAccessControl: true }, 'inquiry-files': true },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
      clientUploads: true,
    }),
  ],
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  graphQL: { disable: true },
  telemetry: false,
});
