import { z } from 'zod';

const booleanStringSchema = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:3001'),
  THROTTLE_TTL_MS: z.coerce.number().int().positive().default(60000),
  THROTTLE_LIMIT: z.coerce.number().int().positive().default(100),

  // Database
  DB_HOST: z.string().min(1),
  DB_PORT: z.coerce.number().int().positive().default(5432),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1),
  DB_SSL: booleanStringSchema,

  // JWT
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().min(1).default('15m'),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_REFRESH_EXPIRES_IN: z.string().min(1).default('7d'),

  // SMTP Mail
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: booleanStringSchema,
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
  SMTP_FROM: z.string().optional().default('SRMS <noreply@srms.ju.edu.et>'),

  // Seed Super Admin
  SEED_SUPER_ADMIN_NAME: z.string().optional().default('System Super Admin'),
  SEED_SUPER_ADMIN_EMAIL: z.string().optional().default(''),
  SEED_SUPER_ADMIN_PASSWORD: z.string().optional().default(''),

  // S3-compatible Storage (MinIO / AWS S3)
  STORAGE_ENDPOINT: z.string().url(),
  STORAGE_REGION: z.string().min(1).default('us-east-1'),
  STORAGE_ACCESS_KEY: z.string().min(1),
  STORAGE_SECRET_KEY: z.string().min(1),
  STORAGE_BUCKET: z.string().min(1),
  STORAGE_FORCE_PATH_STYLE: booleanStringSchema,
  STORAGE_SIGNED_URL_EXPIRES_IN: z.coerce
    .number()
    .int()
    .positive()
    .default(300),

  // Resources & Document Conversion
  RESOURCE_MAX_DOC_MB: z.coerce.number().int().positive().default(50),
  RESOURCE_MAX_IMAGE_MB: z.coerce.number().int().positive().default(10),
  RESOURCE_MAX_VIDEO_MB: z.coerce.number().int().positive().default(500),
  CONVERSION_CONCURRENCY: z.coerce.number().int().positive().default(1),
  CONVERSION_TIMEOUT_MS: z.coerce.number().int().positive().default(120000),
  CONVERSION_MAX_RETRIES: z.coerce.number().int().positive().default(3),
  CONVERSION_POLL_INTERVAL_MS: z.coerce.number().int().positive().default(5000),
  SOFFICE_PATH: z.string().min(1).default('soffice'),

  // Payments
  PAYMENT_RECEIPT_MAX_MB: z.coerce.number().int().positive().default(5),
  PAYMENT_RAPID_RESUBMISSION_THRESHOLD: z.coerce
    .number()
    .int()
    .positive()
    .default(3),
  PAYMENT_RAPID_RESUBMISSION_HOURS: z.coerce
    .number()
    .int()
    .positive()
    .default(24),

  // FCM & Notifications
  FCM_SERVICE_ACCOUNT_PATH: z.string().optional().default(''),
  FCM_SERVICE_ACCOUNT_BASE64: z.string().optional().default(''),
  FCM_PROJECT_ID: z.string().optional().default(''),
  FCM_CLIENT_EMAIL: z.string().optional().default(''),
  FCM_PRIVATE_KEY: z.string().optional().default(''),
  NOTIFICATION_WORKER_CONCURRENCY: z.coerce
    .number()
    .int()
    .positive()
    .default(5),
  NOTIFICATION_MAX_ATTEMPTS: z.coerce.number().int().positive().default(3),
  NOTIFICATION_POLL_INTERVAL_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(5000),

  // Reports
  REPORTS_CACHE_TTL_MS: z.coerce.number().int().min(0).default(30000),
});

export type EnvConfig = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const formatted = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Environment validation failed: ${formatted}`);
  }
  return result.data;
}
