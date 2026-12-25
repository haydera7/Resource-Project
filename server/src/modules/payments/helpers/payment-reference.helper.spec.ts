import {
  PaymentFlagCode,
  PaymentFlagSeverity,
  PaymentStatus,
} from '../enums/payment.enums';
import {
  computePaymentFlags,
  normalizeTransactionReference,
} from './payment-reference.helper';

describe('payment-reference.helper (unit)', () => {
  it('normalizes transaction references by removing spaces, hyphens, underscores, slashes and uppercasing', () => {
    expect(normalizeTransactionReference(' ft-25_12/34 56 ')).toBe(
      'FT25123456',
    );
    expect(normalizeTransactionReference('FT25123456')).toBe('FT25123456');
  });

  it('computes DUPLICATE_RECEIPT (HIGH for PENDING/APPROVED, MEDIUM for REJECTED)', () => {
    const highFlags = computePaymentFlags({
      studentId: 'stu-1',
      receiptMatch: { studentId: 'stu-2', status: PaymentStatus.APPROVED },
      rejectedRefMatch: null,
      recentSubmissionCount: 0,
      rapidThreshold: 3,
      rapidWindowHours: 24,
    });
    expect(highFlags).toHaveLength(1);
    expect(highFlags[0].code).toBe(PaymentFlagCode.DUPLICATE_RECEIPT);
    expect(highFlags[0].severity).toBe(PaymentFlagSeverity.HIGH);
    expect(highFlags[0].detail).toContain('another student');

    const medFlags = computePaymentFlags({
      studentId: 'stu-1',
      receiptMatch: { studentId: 'stu-1', status: PaymentStatus.REJECTED },
      rejectedRefMatch: null,
      recentSubmissionCount: 0,
      rapidThreshold: 3,
      rapidWindowHours: 24,
    });
    expect(medFlags[0].severity).toBe(PaymentFlagSeverity.MEDIUM);
    expect(medFlags[0].detail).toContain('this student');
  });

  it('computes REFERENCE_PREVIOUSLY_REJECTED and RAPID_RESUBMISSION flags', () => {
    const flags = computePaymentFlags({
      studentId: 'stu-1',
      receiptMatch: null,
      rejectedRefMatch: { studentId: 'stu-2' },
      recentSubmissionCount: 3,
      rapidThreshold: 3,
      rapidWindowHours: 24,
    });

    expect(flags.map((f) => f.code)).toEqual([
      PaymentFlagCode.REFERENCE_PREVIOUSLY_REJECTED,
      PaymentFlagCode.RAPID_RESUBMISSION,
    ]);
    expect(flags[0].severity).toBe(PaymentFlagSeverity.HIGH);
    expect(flags[1].severity).toBe(PaymentFlagSeverity.LOW);
  });
});
