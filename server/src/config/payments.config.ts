import { registerAs } from '@nestjs/config';

export const paymentsConfig = registerAs('payments', () => ({
  receiptMaxBytes:
    Number.parseInt(process.env.PAYMENT_RECEIPT_MAX_MB ?? '5', 10) *
    1024 *
    1024,
  rapidResubmissionThreshold: Number.parseInt(
    process.env.PAYMENT_RAPID_RESUBMISSION_THRESHOLD ?? '3',
    10,
  ),
  rapidResubmissionWindowHours: Number.parseInt(
    process.env.PAYMENT_RAPID_RESUBMISSION_HOURS ?? '24',
    10,
  ),
}));
