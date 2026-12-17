import type { CollectionConfig } from 'payload';
import { anyone, loggedIn } from '../util';

/** Product photos (Vercel Blob). Sizes match the existing site images. */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: { de: 'Foto', ru: 'Фото' }, plural: { de: 'Fotos', ru: 'Фото' } },
  admin: { group: { de: 'Katalog', ru: 'Каталог' } },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [{ name: 'alt', type: 'text', localized: true, label: { de: 'Alternativtext', ru: 'Альтернативный текст' } }],
  upload: {
    mimeTypes: ['image/*'],
    formatOptions: { format: 'webp', options: { quality: 82 } },
    resizeOptions: { width: 2400, withoutEnlargement: true },
    imageSizes: [
      { name: 'w480', width: 480, formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'w960', width: 960, formatOptions: { format: 'webp', options: { quality: 82 } } },
      { name: 'w1600', width: 1600, formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
    adminThumbnail: 'w480',
  },
};

/** Photos attached to form submissions – only visible when logged in. */
export const InquiryFiles: CollectionConfig = {
  slug: 'inquiry-files',
  labels: { singular: { de: 'Anhang', ru: 'Вложение' }, plural: { de: 'Anhänge', ru: 'Вложения' } },
  admin: { group: { de: 'Anfragen', ru: 'Заявки' }, hidden: true },
  access: { read: loggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [],
  upload: { mimeTypes: ['image/*'] },
};
