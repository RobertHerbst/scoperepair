import type { CollectionConfig } from 'payload';
import { loggedIn } from '../util';

const L = (de: string, en: string) => ({ de, en });

export const INQUIRY_TYPES = [
  { value: 'repair', label: L('Abholauftrag / Reparatur', 'Pick-up order / repair') },
  { value: 'loaner', label: L('Leihgerät', 'Loaner') },
  { value: 'buy', label: L('Ankauf (Gerät verkaufen)', 'Buy-back') },
  { value: 'product', label: L('Kaufanfrage Gerät', 'Product inquiry') },
  { value: 'contact', label: L('Kontakt', 'Contact') },
  { value: 'callback', label: L('Rückruf', 'Callback') },
  { value: 'other', label: L('Sonstiges', 'Other') },
];

/** Every form on the website lands here (and is e-mailed as before). */
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: L('Anfrage', 'Request'), plural: L('Anfragen', 'Requests') },
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'type', 'name', 'status', 'createdAt'],
    listSearchableFields: ['subject', 'name', 'email', 'company'],
    group: L('Anfragen', 'Requests'),
    pagination: { defaultLimit: 50 },
  },
  defaultSort: '-createdAt',
  access: { read: loggedIn, create: () => false, update: loggedIn, delete: loggedIn },
  fields: [
    { type: 'row', fields: [
      { name: 'status', type: 'select', required: true, defaultValue: 'new', label: L('Status', 'Status'), admin: { width: '33%', components: { Cell: '@/cms/admin/Cells#StatusCell' } },
        options: [{ value: 'new', label: L('Neu', 'New') }, { value: 'progress', label: L('In Bearbeitung', 'In progress') }, { value: 'done', label: L('Erledigt', 'Done') }] },
      { name: 'type', type: 'select', required: true, defaultValue: 'other', label: L('Art', 'Type'), options: INQUIRY_TYPES, admin: { width: '33%', readOnly: true } },
      { name: 'lang', type: 'text', label: L('Sprache', 'Language'), admin: { width: '34%', readOnly: true } },
    ] },
    { name: 'subject', type: 'text', label: L('Betreff', 'Subject'), admin: { readOnly: true } },
    { type: 'row', fields: [
      { name: 'name', type: 'text', label: L('Name', 'Name'), admin: { width: '25%', readOnly: true } },
      { name: 'company', type: 'text', label: L('Firma', 'Company'), admin: { width: '25%', readOnly: true } },
      { name: 'email', type: 'email', label: L('E-Mail', 'E-mail'), admin: { width: '25%', readOnly: true } },
      { name: 'phone', type: 'text', label: L('Telefon', 'Phone'), admin: { width: '25%', readOnly: true } },
    ] },
    { name: 'fields', type: 'array', label: L('Angaben aus dem Formular', 'Form data'), admin: { readOnly: true },
      fields: [{ type: 'row', fields: [
        { name: 'label', type: 'text', admin: { width: '35%' } },
        { name: 'value', type: 'textarea', admin: { width: '65%' } },
      ] }] },
    { name: 'files', type: 'upload', relationTo: 'inquiry-files', hasMany: true, label: L('Fotos', 'Photos'), admin: { readOnly: true } },
    { name: 'note', type: 'textarea', label: L('Interne Notiz', 'Internal note') },
    { name: 'page', type: 'text', label: L('Gesendet von Seite', 'Sent from page'), admin: { position: 'sidebar', readOnly: true } },
    { name: 'mailed', type: 'checkbox', label: L('Per E-Mail zugestellt', 'Delivered by e-mail'), admin: { position: 'sidebar', readOnly: true } },
  ],
};
