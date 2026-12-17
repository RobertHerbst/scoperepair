import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { de: 'Benutzer', ru: 'Пользователь' }, plural: { de: 'Benutzer', ru: 'Пользователи' } },
  admin: { useAsTitle: 'email', group: { de: 'System', ru: 'Система' } },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000, tokenExpiration: 60 * 60 * 24 * 7 },
  fields: [{ name: 'name', type: 'text', label: { de: 'Name', ru: 'Имя' } }],
};
