import { describe, expect, it } from 'vitest';
import { getHighestFlagSeverity } from '@/lib/payment-helpers';
import { rejectPaymentSchema } from '@/lib/payment-schemas';
import { PaymentFlag } from '@/types/payments';

describe('rejectPaymentSchema', () => {
  it('trims and accepts a valid rejection reason between 3 and 500 chars', () => {
    const res = rejectPaymentSchema.safeParse({
      reason: '  Transaction ID not found  ',
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.reason).toBe('Transaction ID not found');
    }
  });

  it('rejects reasons shorter than 3 chars or longer than 500 chars', () => {
    expect(rejectPaymentSchema.safeParse({ reason: 'ab' }).success).toBe(false);
    expect(
      rejectPaymentSchema.safeParse({ reason: 'a'.repeat(501) }).success,
    ).toBe(false);
  });
});

describe('getHighestFlagSeverity', () => {
  it('returns null for empty flags and highest severity otherwise', () => {
    expect(getHighestFlagSeverity([])).toBeNull();

    const flags: PaymentFlag[] = [
      {
        code: 'RAPID_RESUBMISSION',
        severity: 'LOW',
        detail: 'Rapid',
      },
      {
        code: 'DUPLICATE_RECEIPT',
        severity: 'HIGH',
        detail: 'Dup',
      },
      {
        code: 'REFERENCE_PREVIOUSLY_REJECTED',
        severity: 'MEDIUM',
        detail: 'Prev',
      },
    ];
    expect(getHighestFlagSeverity(flags)).toBe('HIGH');

    expect(
      getHighestFlagSeverity([flags[0], flags[2]]),
    ).toBe('MEDIUM');
  });
});
