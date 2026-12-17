import type { CollectionConfig } from 'payload';
import { anyone, loggedIn, revalidateSite } from '../util';

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: { de: 'Weiterleitung', en: 'Redirect' }, plural: { de: 'Weiterleitungen', en: 'Redirects' } },
  admin: { useAsTitle: 'from', defaultColumns: ['from', 'to', 'updatedAt'], group: { de: 'System', en: 'System' },
    description: { de: 'Alte Adressen, die dauerhaft (301) auf neue weiterleiten. Wird beim Ändern oder Löschen von Geräten automatisch gepflegt.', en: 'Old addresses permanently (301) redirected to new ones. Maintained automatically when products are renamed or deleted.' } },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    { name: 'from', type: 'text', required: true, unique: true, index: true, label: { de: 'Von (alte Adresse)', en: 'From' }, admin: { placeholder: '/endoskop/alte-adresse/' } },
    { name: 'to', type: 'text', required: true, label: { de: 'Nach', en: 'To' }, admin: { placeholder: '/gebrauchte-endoskope/' } },
  ],
  hooks: { afterChange: [({ context }) => revalidateSite(context)], afterDelete: [({ context }) => revalidateSite(context)] },
};
