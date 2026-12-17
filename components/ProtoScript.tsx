'use client';
import { useEffect } from 'react';

/**
 * Loads the site behaviour (public/js/proto.js: menus, catalogue filters, wizards, forms …)
 * only after React has hydrated, so its DOM changes never clash with hydration.
 */
export function ProtoScript() {
  useEffect(() => {
    if (document.querySelector('script[data-proto]')) return;
    const s = document.createElement('script');
    s.src = '/js/proto.js';
    s.dataset.proto = '';
    document.body.appendChild(s);
  }, []);
  return null;
}
