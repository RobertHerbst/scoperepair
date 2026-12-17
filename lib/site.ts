export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://scoperepair.de').replace(/\/$/, '');
/** Search engines only index the real domain: set SITE_INDEX=1 in Vercel when scoperepair.de points here. */
export const INDEXABLE = process.env.SITE_INDEX === '1';
