'use client';
import { useTranslation } from '@payloadcms/ui';

/* scopeREPAIR logo on the CMS login screen */
export function Logo() {
  return <img src="/img/scopeREPAIR-Logo2025-300small.webp" alt="scopeREPAIR" style={{ width: 200, height: 'auto' }} />;
}
/* Payload's "home" slot at the start of the breadcrumb: a text link to the overview instead of an icon */
export function Icon() {
  const { i18n } = useTranslation();
  return <span className="sr-home-label">{i18n.language === 'ru' ? 'Обзор' : 'Übersicht'}</span>;
}
