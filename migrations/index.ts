import * as migration_20261217_103230_initial from './20261217_103230_initial';
import * as migration_20261217_110000_seed_catalog from './20261217_110000_seed_catalog';
import * as migration_20261218_123305_inquiry_files_diagnostics from './20261218_123305_inquiry_files_diagnostics';
import * as migration_20261218_123848_inquiry_field_key from './20261218_123848_inquiry_field_key';

export const migrations = [
  {
    up: migration_20261217_103230_initial.up,
    down: migration_20261217_103230_initial.down,
    name: '20261217_103230_initial',
  },
  {
    up: migration_20261217_110000_seed_catalog.up,
    down: migration_20261217_110000_seed_catalog.down,
    name: '20261217_110000_seed_catalog',
  },
  {
    up: migration_20261218_123305_inquiry_files_diagnostics.up,
    down: migration_20261218_123305_inquiry_files_diagnostics.down,
    name: '20261218_123305_inquiry_files_diagnostics',
  },
  {
    up: migration_20261218_123848_inquiry_field_key.up,
    down: migration_20261218_123848_inquiry_field_key.down,
    name: '20261218_123848_inquiry_field_key'
  },
];
