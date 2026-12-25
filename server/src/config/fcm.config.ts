import { registerAs } from '@nestjs/config';

export const fcmConfig = registerAs('fcm', () => ({
  serviceAccountPath: process.env.FCM_SERVICE_ACCOUNT_PATH ?? '',
  serviceAccountBase64: process.env.FCM_SERVICE_ACCOUNT_BASE64 ?? '',
  projectId: process.env.FCM_PROJECT_ID ?? '',
  clientEmail: process.env.FCM_CLIENT_EMAIL ?? '',
  privateKey: (process.env.FCM_PRIVATE_KEY ?? '').replace(/\\n/g, '\n'),
  workerConcurrency: Number.parseInt(
    process.env.NOTIFICATION_WORKER_CONCURRENCY ?? '5',
    10,
  ),
  maxAttempts: Number.parseInt(
    process.env.NOTIFICATION_MAX_ATTEMPTS ?? '3',
    10,
  ),
  pollIntervalMs: Number.parseInt(
    process.env.NOTIFICATION_POLL_INTERVAL_MS ?? '5000',
    10,
  ),
}));
