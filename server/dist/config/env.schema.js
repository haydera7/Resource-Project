"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.envSchema = void 0;
exports.validateEnv = validateEnv;
const zod_1 = require("zod");
const booleanStringSchema = zod_1.z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true');
exports.envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z
        .enum(['development', 'production', 'test'])
        .default('development'),
    PORT: zod_1.z.coerce.number().int().positive().default(3000),
    CORS_ORIGIN: zod_1.z.string().min(1).default('http://localhost:3001'),
    THROTTLE_TTL_MS: zod_1.z.coerce.number().int().positive().default(60000),
    THROTTLE_LIMIT: zod_1.z.coerce.number().int().positive().default(100),
    DB_HOST: zod_1.z.string().min(1),
    DB_PORT: zod_1.z.coerce.number().int().positive().default(5432),
    DB_USERNAME: zod_1.z.string().min(1),
    DB_PASSWORD: zod_1.z.string().min(1),
    DB_NAME: zod_1.z.string().min(1),
    DB_SSL: booleanStringSchema,
    JWT_ACCESS_SECRET: zod_1.z.string().min(32),
    JWT_ACCESS_EXPIRES_IN: zod_1.z.string().min(1).default('15m'),
    JWT_REFRESH_SECRET: zod_1.z.string().min(32),
    JWT_REFRESH_EXPIRES_IN: zod_1.z.string().min(1).default('7d'),
    SMTP_HOST: zod_1.z.string().optional().default(''),
    SMTP_PORT: zod_1.z.coerce.number().int().positive().default(587),
    SMTP_SECURE: booleanStringSchema,
    SMTP_USER: zod_1.z.string().optional().default(''),
    SMTP_PASS: zod_1.z.string().optional().default(''),
    SMTP_FROM: zod_1.z.string().optional().default('SRMS <noreply@srms.ju.edu.et>'),
    SEED_SUPER_ADMIN_NAME: zod_1.z.string().optional().default('System Super Admin'),
    SEED_SUPER_ADMIN_EMAIL: zod_1.z.string().optional().default(''),
    SEED_SUPER_ADMIN_PASSWORD: zod_1.z.string().optional().default(''),
    STORAGE_ENDPOINT: zod_1.z.string().url(),
    STORAGE_REGION: zod_1.z.string().min(1).default('us-east-1'),
    STORAGE_ACCESS_KEY: zod_1.z.string().min(1),
    STORAGE_SECRET_KEY: zod_1.z.string().min(1),
    STORAGE_BUCKET: zod_1.z.string().min(1),
    STORAGE_FORCE_PATH_STYLE: booleanStringSchema,
    STORAGE_SIGNED_URL_EXPIRES_IN: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .default(300),
    RESOURCE_MAX_DOC_MB: zod_1.z.coerce.number().int().positive().default(50),
    RESOURCE_MAX_IMAGE_MB: zod_1.z.coerce.number().int().positive().default(10),
    RESOURCE_MAX_VIDEO_MB: zod_1.z.coerce.number().int().positive().default(500),
    CONVERSION_CONCURRENCY: zod_1.z.coerce.number().int().positive().default(1),
    CONVERSION_TIMEOUT_MS: zod_1.z.coerce.number().int().positive().default(120000),
    CONVERSION_MAX_RETRIES: zod_1.z.coerce.number().int().positive().default(3),
    CONVERSION_POLL_INTERVAL_MS: zod_1.z.coerce.number().int().positive().default(5000),
    SOFFICE_PATH: zod_1.z.string().min(1).default('soffice'),
    PAYMENT_RECEIPT_MAX_MB: zod_1.z.coerce.number().int().positive().default(5),
    PAYMENT_RAPID_RESUBMISSION_THRESHOLD: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .default(3),
    PAYMENT_RAPID_RESUBMISSION_HOURS: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .default(24),
    FCM_SERVICE_ACCOUNT_PATH: zod_1.z.string().optional().default(''),
    FCM_SERVICE_ACCOUNT_BASE64: zod_1.z.string().optional().default(''),
    FCM_PROJECT_ID: zod_1.z.string().optional().default(''),
    FCM_CLIENT_EMAIL: zod_1.z.string().optional().default(''),
    FCM_PRIVATE_KEY: zod_1.z.string().optional().default(''),
    NOTIFICATION_WORKER_CONCURRENCY: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .default(5),
    NOTIFICATION_MAX_ATTEMPTS: zod_1.z.coerce.number().int().positive().default(3),
    NOTIFICATION_POLL_INTERVAL_MS: zod_1.z.coerce
        .number()
        .int()
        .positive()
        .default(5000),
    REPORTS_CACHE_TTL_MS: zod_1.z.coerce.number().int().min(0).default(30000),
});
function validateEnv(config) {
    const result = exports.envSchema.safeParse(config);
    if (!result.success) {
        const formatted = result.error.issues
            .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
            .join('; ');
        throw new Error(`Environment validation failed: ${formatted}`);
    }
    return result.data;
}
//# sourceMappingURL=env.schema.js.map