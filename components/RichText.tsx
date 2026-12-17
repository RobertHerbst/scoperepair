import { Fragment, type ReactNode } from 'react';
import { css } from './ui';

/* Minimal renderer for the CMS rich text (Lexical JSON), keeping the site's markup:
   h2 → h3, h3 → small h3, paragraphs, lists, bold/italic, links. */
type Node = { type: string; tag?: string; text?: string; format?: number; url?: string; fields?: { url?: string; newTab?: boolean }; listType?: string; children?: Node[] };

function inline(n: Node, k: number): ReactNode {
  if (n.type === 'text') {
    let el: ReactNode = n.text;
    if ((n.format || 0) & 1) el = <b>{el}</b>;
    if ((n.format || 0) & 2) el = <i>{el}</i>;
    return <Fragment key={k}>{el}</Fragment>;
  }
  if (n.type === 'linebreak') return <br key={k} />;
  if (n.type === 'link' || n.type === 'autolink') {
    const href = n.fields?.url || n.url || '#';
    return <a key={k} href={href} {...(n.fields?.newTab ? { target: '_blank', rel: 'noopener' } : {})}>{(n.children || []).map(inline)}</a>;
  }
  return <Fragment key={k}>{(n.children || []).map(inline)}</Fragment>;
}

function block(n: Node, k: number): ReactNode {
  const kids = (n.children || []).map(inline);
  switch (n.type) {
    case 'heading': return n.tag === 'h3' ? <h3 key={k} style={css('font-size:19px')}>{kids}</h3> : <h3 key={k}>{kids}</h3>;
    case 'list': {
      const items = (n.children || []).map((li, i) => <li key={i}>{(li.children || []).map((c, j) => (c.type === 'list' ? block(c, j) : inline(c, j)))}</li>);
      return n.listType === 'number' ? <ol key={k}>{items}</ol> : <ul key={k}>{items}</ul>;
    }
    default: return kids.length ? <p key={k}>{kids}</p> : null;
  }
}

export function hasRichText(v: unknown): boolean {
  const r = (v as { root?: Node } | null)?.root;
  return Boolean(r && r.children && r.children.some((c) => (c.children || []).length));
}

export function RichText({ value }: { value: unknown }) {
  const root = (value as { root?: Node } | null)?.root;
  if (!root) return null;
  return <>{(root.children || []).map(block)}</>;
}
