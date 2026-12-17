import * as migration_20261217_103230_initial from './20261217_103230_initial';
import * as migration_20261217_110000_seed_catalog from './20261217_110000_seed_catalog';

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
];
