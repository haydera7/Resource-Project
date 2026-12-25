import {
  PaymentFlag,
  PaymentFlagCode,
  PaymentFlagSeverity,
  PaymentStatus,
} from '../enums/payment.enums';

export function normalizeTransactionReference(raw: string): string {
  return raw
    .trim()
    .replace(/[\s\-_/]/g, '')
    .toUpperCase();
}

export interface ComputePaymentFlagsInput {
  studentId: string;
  receiptMatch: { studentId: string; status: PaymentStatus } | null;
  rejectedRefMatch: { studentId: string } | null;
  recentSubmissionCount: number;
  rapidThreshold: number;
  rapidWindowHours: number;
}

export function computePaymentFlags(
  input: ComputePaymentFlagsInput,
): PaymentFlag[] {
  const flags: PaymentFlag[] = [];

  if (input.receiptMatch) {
    const sameStudent = input.receiptMatch.studentId === input.studentId;
    const isHigh =
      input.receiptMatch.status === PaymentStatus.PENDING ||
      input.receiptMatch.status === PaymentStatus.APPROVED;

    flags.push({
      code: PaymentFlagCode.DUPLICATE_RECEIPT,
      severity: isHigh ? PaymentFlagSeverity.HIGH : PaymentFlagSeverity.MEDIUM,
      detail: sameStudent
        ? `Same receipt image was previously uploaded by this student (${input.receiptMatch.status}).`
        : `Same receipt image was previously uploaded by another student (${input.receiptMatch.status}).`,
    });
  }

  if (input.rejectedRefMatch) {
    const sameStudent = input.rejectedRefMatch.studentId === input.studentId;
    flags.push({
      code: PaymentFlagCode.REFERENCE_PREVIOUSLY_REJECTED,
      severity: sameStudent
        ? PaymentFlagSeverity.MEDIUM
        : PaymentFlagSeverity.HIGH,
      detail: sameStudent
        ? 'This transaction reference was used on an earlier rejected payment by this student.'
        : 'This transaction reference was used on an earlier rejected payment by another student.',
    });
  }

  if (input.recentSubmissionCount >= input.rapidThreshold) {
    flags.push({
      code: PaymentFlagCode.RAPID_RESUBMISSION,
      severity:
        input.recentSubmissionCount >= input.rapidThreshold + 2
          ? PaymentFlagSeverity.MEDIUM
          : PaymentFlagSeverity.LOW,
      detail: `Student has submitted ${input.recentSubmissionCount + 1} payments within the last ${input.rapidWindowHours} hours.`,
    });
  }

  return flags;
}
