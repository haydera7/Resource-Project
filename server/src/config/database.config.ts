import { registerAs } from '@nestjs/config';

export const databaseConfig = registerAs('database', () => ({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number.parseInt(process.env.DB_PORT ?? '5432', 10),
  username: process.env.DB_USERNAME ?? 'srms',
  password: process.env.DB_PASSWORD ?? 'srms_dev_password',
  name: process.env.DB_NAME ?? 'srms_db',
  ssl: process.env.DB_SSL === 'true',
}));
