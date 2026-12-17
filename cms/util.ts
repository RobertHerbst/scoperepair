import { revalidatePath } from 'next/cache';

export const slugify = (s: string) =>
  s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** All public pages are static; after a change in the CMS they are rebuilt on the next visit. */
export function revalidateSite(context?: Record<string, unknown>) {
  if (context?.disableRevalidate) return;
  try { revalidatePath('/', 'layout'); } catch { /* outside a Next.js request (migrations, scripts) */ }
}

export const loggedIn = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);
export const anyone = () => true;
