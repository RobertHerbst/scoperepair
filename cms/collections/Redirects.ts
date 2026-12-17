import type { CollectionConfig } from 'payload';
import { anyone, loggedIn, revalidateSite } from '../util';

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: { de: 'Weiterleitung', ru: 'Перенаправление' }, plural: { de: 'Weiterleitungen', ru: 'Перенаправления' } },
  admin: { useAsTitle: 'from', defaultColumns: ['from', 'to', 'updatedAt'], group: { de: 'System', ru: 'Система' },
    description: { de: 'Alte Adressen, die dauerhaft (301) auf neue weiterleiten. Wird beim Ändern oder Löschen von Geräten automatisch gepflegt.', ru: 'Старые адреса, которые навсегда перенаправляются на новые. Заполняется автоматически при смене адреса или удалении аппарата.' } },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [
    { name: 'from', type: 'text', required: true, unique: true, index: true, label: { de: 'Von (alte Adresse)', ru: 'Откуда (старый адрес)' }, admin: { placeholder: '/endoskop/alte-adresse/' } },
    { name: 'to', type: 'text', required: true, label: { de: 'Nach', ru: 'Куда' }, admin: { placeholder: '/gebrauchte-endoskope/' } },
  ],
  hooks: { afterChange: [({ context }) => revalidateSite(context)], afterDelete: [({ context }) => revalidateSite(context)] },
};
