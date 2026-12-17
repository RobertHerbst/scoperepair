# scopeREPAIR – Website

Next.js (App Router) + TypeScript, deployed on Vercel (Robert, Pro, region fra1).
Design = variant 01 „Klar“ from the approved prototype, 1:1.

```
npm install
npm run dev                 # http://localhost:3000
npm run build && npm start
python3 tests/flows.py      # interaction tests (needs a running build on :3000, pip install playwright)
```

## Structure
- `app/(site)/[[...slug]]/` – all public pages (one route table, see `lib/routes.ts`), `app/api/send` – forms → e-mail (Resend).
- `lib/routes.ts` – URL scheme = the live scoperepair.de: DE at the root, EN under `/en/`, product URLs unchanged.
- `content/` – texts and catalogue exported from the prototype (`npm run export-content`); `seo.json` = titles/descriptions of the live site.
- `components/` – page components; `public/js/proto.js` – site behaviour (menus, filters, wizards, forms), loaded after hydration.
- `styles/v1.css` – design system from the prototype (unchanged), `styles/site.css` – production additions.
- `prototype/` – the old Python/Jinja prototype (reference only).

## Environment variables (Vercel)
| Name | Purpose |
|---|---|
| `RESEND_API_KEY` | e-mail sending |
| `MAIL_TO` | recipient(s) of form submissions |
| `MAIL_FROM` | sender, e.g. `scopeREPAIR Website <website@scoperepair.de>` (domain verified in Resend) |
| `NEXT_PUBLIC_SITE_URL` | default `https://scoperepair.de` (canonical, sitemap) |
| `SITE_INDEX` | set to `1` only when scoperepair.de points here; otherwise everything is `noindex` |

Next: Neon (Postgres) + Vercel Blob → CMS (requests, catalogue, settings).
