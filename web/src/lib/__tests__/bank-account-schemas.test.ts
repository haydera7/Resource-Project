import { describe, expect, it } from 'vitest';
import { formatAuditChangesSummary } from '@/lib/bank-account-helpers';
import { bankAccountFormSchema } from '@/lib/bank-account-schemas';

describe('bankAccountFormSchema', () => {
  it('validates and trims a complete bank account payload', () => {
    const res = bankAccountFormSchema.safeParse({
      bankName: '  Commercial   Bank of Ethiopia ',
      holderName: '  Jimma   University ',
      accountNumber: ' 1000-0000  1234 ',
      type: 'BANK',
      status: 'ACTIVE',
      instructions: '  Include student ID  ',
    });

    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.bankName).toBe('Commercial Bank of Ethiopia');
      expect(res.data.holderName).toBe('Jimma University');
      expect(res.data.accountNumber).toBe('1000-0000 1234');
      expect(res.data.instructions).toBe('Include student ID');
    }
  });

  it('rejects invalid account numbers and missing required fields', () => {
    expect(
      bankAccountFormSchema.safeParse({
        bankName: '',
        holderName: '',
        accountNumber: '12',
        type: 'BANK',
      }).success,
    ).toBe(false);

    expect(
      bankAccountFormSchema.safeParse({
        bankName: 'CBE',
        holderName: 'JU',
        accountNumber: '1000_!@#',
        type: 'BANK',
      }).success,
    ).toBe(false);
  });

  it('rejects instructions over 1000 chars or containing markup', () => {
    expect(
      bankAccountFormSchema.safeParse({
        bankName: 'CBE',
        holderName: 'JU',
        accountNumber: '10001234',
        type: 'BANK',
        instructions: 'a'.repeat(1001),
      }).success,
    ).toBe(false);

    expect(
      bankAccountFormSchema.safeParse({
        bankName: 'CBE',
        holderName: 'JU',
        accountNumber: '10001234',
        type: 'BANK',
        instructions: '<b>Pay</b>',
      }).success,
    ).toBe(false);
  });
});

describe('formatAuditChangesSummary', () => {
  it('formats updated field diffs and skips internal institutionKey', () => {
    expect(
      formatAuditChangesSummary('UPDATED', {
        institutionKey: { before: 'cbe', after: 'cbe' },
        accountNumber: { before: '1000 1234', after: '1000 9876' },
      }),
    ).toEqual(['Account number: 1000 1234 to 1000 9876']);
  });

  it('formats CREATED, ACTIVATED, DEACTIVATED, and DELETED actions', () => {
    expect(
      formatAuditChangesSummary('CREATED', {
        bankName: { before: null, after: 'Awash Bank' },
        accountNumber: { before: null, after: '0132-0001' },
      }),
    ).toEqual(['Account created (Awash Bank · 0132-0001)']);

    expect(formatAuditChangesSummary('ACTIVATED', {})).toEqual([
      'Status: INACTIVE to ACTIVE',
    ]);
    expect(formatAuditChangesSummary('DEACTIVATED', {})).toEqual([
      'Status: ACTIVE to INACTIVE',
    ]);
    expect(formatAuditChangesSummary('DELETED', {})).toEqual([
      'Account soft-deleted',
    ]);
  });
});
