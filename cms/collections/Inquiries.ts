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
    // What the visitor sent: shown read-only by cms/admin/InquiryView.tsx; the raw fields are hidden.
    { name: 'view', type: 'ui', admin: { components: { Field: '@/cms/admin/InquiryView#InquiryView' } } },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', label: L('Status', 'Статус'), admin: { position: 'sidebar', components: { Cell: '@/cms/admin/Cells#StatusCell' } },
      options: [{ value: 'new', label: L('Neu', 'Новая') }, { value: 'progress', label: L('In Bearbeitung', 'В работе') }, { value: 'done', label: L('Erledigt', 'Закрыта') }] },
    { name: 'note', type: 'textarea', label: L('Interne Notiz', 'Внутренняя заметка'), admin: { position: 'sidebar', rows: 6, description: L('Nur im CMS sichtbar.', 'Видна только в CMS.') } },
    { name: 'type', type: 'select', required: true, defaultValue: 'other', label: L('Art', 'Тип'), options: INQUIRY_TYPES, admin: { hidden: true } },
    { name: 'lang', type: 'text', label: L('Sprache', 'Язык'), admin: { hidden: true } },
    { name: 'subject', type: 'text', label: L('Betreff', 'Тема'), admin: { hidden: true } },
    { name: 'name', type: 'text', label: L('Name', 'Имя'), admin: { hidden: true } },
    { name: 'company', type: 'text', label: L('Firma', 'Фирма'), admin: { hidden: true } },
    { name: 'email', type: 'email', label: L('E-Mail', 'E-mail'), admin: { hidden: true } },
    { name: 'phone', type: 'text', label: L('Telefon', 'Телефон'), admin: { hidden: true } },
    { name: 'fields', type: 'array', label: L('Angaben aus dem Formular', 'Данные из формы'), admin: { hidden: true },
      fields: [{ name: 'label', type: 'text' }, { name: 'value', type: 'textarea' }, { name: 'key', type: 'text' }] },
    { name: 'files', type: 'upload', relationTo: 'inquiry-files', hasMany: true, label: L('Fotos', 'Фото'), admin: { hidden: true } },
    { name: 'filesSkipped', type: 'number', label: L('Nicht angehängte Fotos', 'Неприкреплённые фото'), admin: { hidden: true } },
    { name: 'filesError', type: 'text', label: L('Fehler beim Speichern der Fotos', 'Ошибка сохранения фото'), admin: { hidden: true } },
    { name: 'page', type: 'text', label: L('Gesendet von Seite', 'Отправлено со страницы'), admin: { hidden: true } },
    { name: 'mailed', type: 'checkbox', label: L('Per E-Mail zugestellt', 'Отправлено по e-mail'), admin: { hidden: true } },
  ],
};
