import type { GlobalConfig } from 'payload';
import { anyone, loggedIn, revalidateSite } from '../util';

const L = (de: string, en: string) => ({ de, en });

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: L('Einstellungen', 'Settings'),
  admin: { group: L('Website', 'Website') },
  access: { read: anyone, update: loggedIn },
  hooks: { afterChange: [({ context }) => revalidateSite(context)] },
  fields: [
    { type: 'tabs', tabs: [
      { label: L('Allgemein', 'General'), fields: [
        { name: 'showPrices', type: 'checkbox', defaultValue: true, label: L('Preise auf der Website anzeigen', 'Show prices on the website'),
          admin: { description: L('Aus = überall „Preis auf Anfrage“, auch bei Geräten mit Preis.', 'Off = “Price on request” everywhere.') } },
        { name: 'announcement', type: 'text', localized: true, label: L('Hinweisleiste oben', 'Announcement bar'),
          admin: { description: L('z. B. „Zwischen den Feiertagen geschlossen“. Leer = keine Leiste.', 'Empty = no bar.') } },
      ] },
      { label: L('Kontakt', 'Contact'), fields: [
        { type: 'row', fields: [
          { name: 'phone', type: 'text', required: true, label: L('Telefon', 'Phone'), admin: { width: '33%' } },
          { name: 'fax', type: 'text', label: 'Fax', admin: { width: '33%' } },
          { name: 'email', type: 'email', required: true, label: L('E-Mail', 'E-mail'), admin: { width: '34%' } },
        ] },
        { type: 'row', fields: [
          { name: 'street', type: 'text', required: true, label: L('Straße', 'Street'), admin: { width: '40%' } },
          { name: 'zip', type: 'text', required: true, label: L('PLZ', 'ZIP'), admin: { width: '20%' } },
          { name: 'city', type: 'text', required: true, label: L('Ort', 'City'), admin: { width: '40%' } },
        ] },
        { type: 'row', fields: [
          { name: 'ceo', type: 'text', label: L('Ansprechpartner', 'Contact person'), admin: { width: '50%' } },
          { name: 'ceoRole', type: 'text', localized: true, label: L('Funktion', 'Role'), admin: { width: '50%' } },
        ] },
        { name: 'hours', type: 'array', label: L('Öffnungszeiten', 'Opening hours'), labels: { singular: L('Zeile', 'Row'), plural: L('Zeilen', 'Rows') },
          fields: [{ type: 'row', fields: [
            { name: 'days', type: 'text', required: true, localized: true, label: L('Tage', 'Days'), admin: { width: '60%' } },
            { name: 'time', type: 'text', required: true, label: L('Zeit', 'Time'), admin: { width: '40%', placeholder: '08:00 – 17:00' } },
          ] }] },
      ] },
    ] },
  ],
};
