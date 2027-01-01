import * as migration_20270101_002221 from './20270101_002221';
import * as migration_20270101_002456 from './20270101_002456';

export const migrations = [
  {
    up: migration_20270101_002221.up,
    down: migration_20270101_002221.down,
    name: '20270101_002221',
  },
  {
    up: migration_20270101_002456.up,
    down: migration_20270101_002456.down,
    name: '20270101_002456'
  },
];
