import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: { de: 'Benutzer', en: 'User' }, plural: { de: 'Benutzer', en: 'Users' } },
  admin: { useAsTitle: 'email', group: { de: 'System', en: 'System' } },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000, tokenExpiration: 60 * 60 * 24 * 7 },
  fields: [{ name: 'name', type: 'text', label: { de: 'Name', en: 'Name' } }],
};
