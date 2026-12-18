'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useTranslation } from '@payloadcms/ui';

/* "Overview" link at the top of the sidebar, styled like Payload's own nav links. */
export function NavDashboard() {
  const pathname = usePathname();
  const { i18n } = useTranslation();
  const label = i18n.language === 'ru' ? 'Обзор' : 'Übersicht';
  const active = pathname === '/admin' || pathname === '/admin/';
  // Payload builds nav hrefs with our trailing slash but compares them without it,
  // so it never marks the current section. Mark it ourselves.
  useEffect(() => {
    const here = pathname.replace(/\/$/, '');
    document.querySelectorAll<HTMLElement>('.nav .nav__link').forEach((el) => {
      const href = el.getAttribute('href')?.replace(/\/$/, '');
      const on = el.id === 'nav-dashboard' ? active : Boolean(href && (here === href || here.startsWith(href + '/')));
      if (on) el.setAttribute('data-active', ''); else el.removeAttribute('data-active');
    });
  }, [pathname, active]);
  const inner = (<>{active && <div className="nav__link-indicator" />}<span className="nav__link-label">{label}</span></>);
  return (
    <div className="nav-dashboard">
      <Link className="nav-brand" href="/admin" prefetch={false} aria-label={label}>
        <img src="/img/scopeREPAIR-Logo2025-300small.webp" alt="scopeREPAIR" width={132} height={50} />
      </Link>
      {active
        ? <div className="nav__link" id="nav-dashboard">{inner}</div>
        : <Link className="nav__link" id="nav-dashboard" href="/admin" prefetch={false}>{inner}</Link>}
    </div>
  );
}
