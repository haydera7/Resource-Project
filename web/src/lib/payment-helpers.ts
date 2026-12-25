import {
  PaymentFlag,
  PaymentFlagCode,
  PaymentFlagSeverity,
} from '@/types/payments';

const addisFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Africa/Addis_Ababa',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDateTime(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return addisFormatter.format(date);
}

const SEVERITY_RANK: Record<PaymentFlagSeverity, number> = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
};

export function getHighestFlagSeverity(
  flags: PaymentFlag[],
): PaymentFlagSeverity | null {
  if (!flags || flags.length === 0) return null;
  let highest: PaymentFlagSeverity = flags[0].severity;
  for (const flag of flags) {
    if (SEVERITY_RANK[flag.severity] > SEVERITY_RANK[highest]) {
      highest = flag.severity;
    }
  }
  return highest;
}

export function sortFlagsBySeverity(flags: PaymentFlag[]): PaymentFlag[] {
  return [...flags].sort(
    (a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity],
  );
}

export const PAYMENT_FLAG_TITLES: Record<PaymentFlagCode, string> = {
  DUPLICATE_RECEIPT: 'Duplicate Receipt Image',
  REFERENCE_PREVIOUSLY_REJECTED: 'Previously Rejected Reference',
  RAPID_RESUBMISSION: 'Rapid Resubmission Activity',
};

export const REJECT_REASON_PRESETS = [
  'Amount does not match the plan price',
  'Transaction ID not found in the bank records',
  'Transferred to a different account',
  'Receipt is unreadable',
  'This payment was already used',
] as const;
