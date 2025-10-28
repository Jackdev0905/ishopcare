export const DB_NAME = 'ishopcare-preview-test.sqlite3';
import { Options } from '@mikro-orm/core';
import { SqliteDriver } from '@mikro-orm/sqlite';
import { InquiryEntity } from './entities/inquiry/inquiry-entity';

export const MIKRO_ORM_CONFIG: Options = {
  entities: [InquiryEntity],
  dbName: process.env.DB_PATH || './db.sqlite',
  driver: SqliteDriver,
  debug: process.env.NODE_ENV !== 'production',
  migrations: {
    path: './src/mikro-orm/migrations',
  },
};