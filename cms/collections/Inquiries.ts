import type { CollectionConfig } from 'payload';
import { loggedIn } from '../util';

const L = (de: string, ru: string) => ({ de, ru });

export const INQUIRY_TYPES = [
  { value: 'repair', label: L('Abholauftrag / Reparatur', 'Заказ забора / ремонт') },
  { value: 'loaner', label: L('Leihgerät', 'Подменный аппарат') },
  { value: 'buy', label: L('Ankauf (Gerät verkaufen)', 'Выкуп (продажа аппарата)') },
  { value: 'product', label: L('Kaufanfrage Gerät', 'Запрос на покупку') },
  { value: 'contact', label: L('Kontakt', 'Контакт') },
  { value: 'callback', label: L('Rückruf', 'Обратный звонок') },
  { value: 'other', label: L('Sonstiges', 'Другое') },
];

/** Every form on the website lands here (and is e-mailed as before). */
export const Inquiries: CollectionConfig = {
  slug: 'inquiries',
  labels: { singular: L('Anfrage', 'Заявка'), plural: L('Anfragen', 'Заявки') },
  admin: {
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'type', 'name', 'status', 'createdAt'],
    listSearchableFields: ['subject', 'name', 'email', 'company'],
    group: L('Anfragen', 'Заявки'),
    pagination: { defaultLimit: 50 },
  },
  defaultSort: '-createdAt',
  access: { read: loggedIn, create: () => false, update: loggedIn, delete: loggedIn },
  fields: [
    { type: 'row', fields: [
      { name: 'status', type: 'select', required: true, defaultValue: 'new', label: L('Status', 'Статус'), admin: { width: '33%', components: { Cell: '@/cms/admin/Cells#StatusCell' } },
        options: [{ value: 'new', label: L('Neu', 'Новая') }, { value: 'progress', label: L('In Bearbeitung', 'В работе') }, { value: 'done', label: L('Erledigt', 'Закрыта') }] },
      { name: 'type', type: 'select', required: true, defaultValue: 'other', label: L('Art', 'Тип'), options: INQUIRY_TYPES, admin: { width: '33%', readOnly: true } },
      { name: 'lang', type: 'text', label: L('Sprache', 'Язык'), admin: { width: '34%', readOnly: true } },
    ] },
    { name: 'subject', type: 'text', label: L('Betreff', 'Тема'), admin: { readOnly: true } },
    { type: 'row', fields: [
      { name: 'name', type: 'text', label: L('Name', 'Имя'), admin: { width: '25%', readOnly: true } },
      { name: 'company', type: 'text', label: L('Firma', 'Фирма'), admin: { width: '25%', readOnly: true } },
      { name: 'email', type: 'email', label: L('E-Mail', 'E-mail'), admin: { width: '25%', readOnly: true } },
      { name: 'phone', type: 'text', label: L('Telefon', 'Телефон'), admin: { width: '25%', readOnly: true } },
    ] },
    { name: 'fields', type: 'array', label: L('Angaben aus dem Formular', 'Данные из формы'), admin: { readOnly: true },
      fields: [{ type: 'row', fields: [
        { name: 'label', type: 'text', admin: { width: '35%' } },
        { name: 'value', type: 'textarea', admin: { width: '65%' } },
      ] }] },
    { name: 'files', type: 'upload', relationTo: 'inquiry-files', hasMany: true, label: L('Fotos', 'Фото'), admin: { readOnly: true } },
    { name: 'note', type: 'textarea', label: L('Interne Notiz', 'Внутренняя заметка') },
    { name: 'page', type: 'text', label: L('Gesendet von Seite', 'Отправлено со страницы'), admin: { position: 'sidebar', readOnly: true } },
    { name: 'mailed', type: 'checkbox', label: L('Per E-Mail zugestellt', 'Отправлено по e-mail'), admin: { position: 'sidebar', readOnly: true } },
  ],
};
