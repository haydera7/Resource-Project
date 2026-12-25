import { registerAs } from '@nestjs/config';

export const reportsConfig = registerAs('reports', () => ({
  cacheTtlMs: Number.parseInt(process.env.REPORTS_CACHE_TTL_MS ?? '30000', 10),
}));
