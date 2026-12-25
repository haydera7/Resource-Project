import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number.parseInt(process.env.PORT ?? '3000', 10),
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:3001')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  throttleTtlMs: Number.parseInt(process.env.THROTTLE_TTL_MS ?? '60000', 10),
  throttleLimit: Number.parseInt(process.env.THROTTLE_LIMIT ?? '100', 10),
}));
