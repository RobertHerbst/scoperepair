import type { CSSProperties, ReactNode } from 'react';
import { ICONS } from './icons-data';
import type { Lang } from '@/lib/content';

/** Inline style string → React style object (keeps the prototype markup 1:1). */
export function css(s: string): CSSProperties {
  const o: Record<string, string> = {};
  for (const decl of s.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const k = decl.slice(0, i).trim();
    const v = decl.slice(i + 1).trim();
    if (!k) continue;
    o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
  }
  return o as CSSProperties;
}

export function Icon({ name, cls = '' }: { name: string; cls?: string }) {
  return <svg className={('icon ' + cls).trim()} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[name] || '' }} />;
}

/** Trusted HTML from our own content files. */
export function Html({ as: Tag = 'span', html, ...rest }: { as?: 'span' | 'div' | 'p'; html: string } & Record<string, unknown>) {
  return <Tag {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Flag({ l }: { l: Lang }) {
  if (l === 'de')
    return (
      <svg className="flag" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#FFCE00" /><rect width="30" height="13.34" fill="#DD0000" /><rect width="30" height="6.67" fill="#000" /></svg>
    );
  return (
    <svg className="flag" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="60" height="30" fill="#012169" /><path d="M0 0L60 30M60 0L0 30" stroke="#fff" strokeWidth="6" /><path d="M0 0L60 30M60 0L0 30" stroke="#C8102E" strokeWidth="2" /><path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" /><path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" /></svg>
  );
}

/** Decorative inline SVG copied verbatim from the prototype. */
export function Svg({ html, ...rest }: { html: string } & Record<string, unknown>) {
  return <svg aria-hidden="true" {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function Frag({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
