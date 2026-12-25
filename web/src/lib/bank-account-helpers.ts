import {
  BankAccountAuditAction,
  BankAccountAuditChanges,
  BankAccountType,
} from '@/types/bank-accounts';

export const BANK_ACCOUNT_TYPE_LABELS: Record<BankAccountType, string> = {
  BANK: 'Bank',
  MOBILE_MONEY: 'Mobile Money',
  OTHER: 'Other',
};

export const COMMON_BANK_SUGGESTIONS = [
  'Commercial Bank of Ethiopia',
  'Awash Bank',
  'Dashen Bank',
  'Bank of Abyssinia',
  'Telebirr',
  'CBE Birr',
] as const;

const FIELD_LABELS: Record<string, string> = {
  bankName: 'Bank name',
  holderName: 'Holder name',
  accountNumber: 'Account number',
  type: 'Type',
  status: 'Status',
  instructions: 'Instructions',
};

function formatAuditValue(val: unknown): string {
  if (val === null || val === undefined || val === '') return 'None';
  return String(val);
}

export function formatAuditChangesSummary(
  action: BankAccountAuditAction,
  changes: BankAccountAuditChanges,
): string[] {
  if (action === 'CREATED') {
    const bank = formatAuditValue(changes.bankName?.after);
    const num = formatAuditValue(changes.accountNumber?.after);
    return [`Account created (${bank} · ${num})`];
  }
  if (action === 'ACTIVATED') {
    return ['Status: INACTIVE to ACTIVE'];
  }
  if (action === 'DEACTIVATED') {
    return ['Status: ACTIVE to INACTIVE'];
  }
  if (action === 'DELETED') {
    return ['Account soft-deleted'];
  }

  const lines: string[] = [];
  for (const [key, diff] of Object.entries(changes)) {
    if (key === 'institutionKey') continue;
    const label = FIELD_LABELS[key] ?? key;
    lines.push(
      `${label}: ${formatAuditValue(diff.before)} to ${formatAuditValue(diff.after)}`,
    );
  }
  return lines.length > 0 ? lines : ['Account updated'];
}
