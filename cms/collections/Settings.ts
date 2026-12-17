import type { GlobalConfig } from 'payload';
import { anyone, loggedIn, revalidateSite } from '../util';

const L = (de: string, ru: string) => ({ de, ru });

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: L('Einstellungen', 'Настройки'),
  admin: { group: L('Website', 'Сайт') },
  access: { read: anyone, update: loggedIn },
  hooks: { afterChange: [({ context }) => revalidateSite(context)] },
  fields: [
    { type: 'tabs', tabs: [
      { label: L('Allgemein', 'Общее'), fields: [
        { name: 'showPrices', type: 'checkbox', defaultValue: true, label: L('Preise auf der Website anzeigen', 'Показывать цены на сайте'),
          admin: { description: L('Aus = überall „Preis auf Anfrage“, auch bei Geräten mit Preis.', 'Выкл. = везде «Цена по запросу», даже если цена указана.') } },
        { name: 'announcement', type: 'text', localized: true, label: L('Hinweisleiste oben', 'Строка-объявление вверху'),
          admin: { description: L('z. B. „Zwischen den Feiertagen geschlossen“. Leer = keine Leiste.', 'Например, «Между праздниками закрыто». Пусто = без строки.') } },
      ] },
      { label: L('Kontakt', 'Контакт'), fields: [
        { type: 'row', fields: [
          { name: 'phone', type: 'text', required: true, label: L('Telefon', 'Телефон'), admin: { width: '33%' } },
          { name: 'fax', type: 'text', label: 'Fax', admin: { width: '33%' } },
          { name: 'email', type: 'email', required: true, label: L('E-Mail', 'E-mail'), admin: { width: '34%' } },
        ] },
        { type: 'row', fields: [
          { name: 'street', type: 'text', required: true, label: L('Straße', 'Улица'), admin: { width: '40%' } },
          { name: 'zip', type: 'text', required: true, label: L('PLZ', 'Индекс'), admin: { width: '20%' } },
          { name: 'city', type: 'text', required: true, label: L('Ort', 'Город'), admin: { width: '40%' } },
        ] },
        { type: 'row', fields: [
          { name: 'ceo', type: 'text', label: L('Ansprechpartner', 'Контактное лицо'), admin: { width: '50%' } },
          { name: 'ceoRole', type: 'text', localized: true, label: L('Funktion', 'Должность'), admin: { width: '50%' } },
        ] },
        { name: 'hours', type: 'array', label: L('Öffnungszeiten', 'Часы работы'), labels: { singular: L('Zeile', 'Строка'), plural: L('Zeilen', 'Строки') },
          fields: [{ type: 'row', fields: [
            { name: 'days', type: 'text', required: true, localized: true, label: L('Tage', 'Дни'), admin: { width: '60%' } },
            { name: 'time', type: 'text', required: true, label: L('Zeit', 'Время'), admin: { width: '40%', placeholder: '08:00 – 17:00' } },
          ] }] },
      ] },
    ] },
  ],
};
