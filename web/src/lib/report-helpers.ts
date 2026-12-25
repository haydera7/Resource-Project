export const ADDIS_TIMEZONE = 'Africa/Addis_Ababa';

/** Warning threshold in hours for oldest pending payment verification */
export const PENDING_AGE_WARNING_HOURS = 24;

export type DateRangePreset =
  | 'today'
  | 'last7'
  | 'last30'
  | 'thisMonth'
  | 'all'
  | 'custom';

export interface DateRangeValue {
  preset: DateRangePreset;
  from?: string;
  to?: string;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function formatAddisDateKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ADDIS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function formatShortAddisDate(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00+03:00`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: ADDIS_TIMEZONE,
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function getAddisDayStartIso(dateKey: string): string {
  return new Date(`${dateKey}T00:00:00.000+03:00`).toISOString();
}

export function getAddisDayEndIso(dateKey: string): string {
  return new Date(`${dateKey}T23:59:59.999+03:00`).toISOString();
}

export function resolvePresetDateRange(
  preset: DateRangePreset,
  now: Date = new Date(),
  customFrom?: string,
  customTo?: string,
): { from?: string; to?: string } {
  const todayKey = formatAddisDateKey(now);

  switch (preset) {
    case 'today':
      return { from: todayKey, to: todayKey };
    case 'last7': {
      const start = new Date(now.getTime() - 6 * MS_PER_DAY);
      return { from: formatAddisDateKey(start), to: todayKey };
    }
    case 'last30': {
      const start = new Date(now.getTime() - 29 * MS_PER_DAY);
      return { from: formatAddisDateKey(start), to: todayKey };
    }
    case 'thisMonth': {
      const [year, month] = todayKey.split('-');
      return { from: `${year}-${month}-01`, to: todayKey };
    }
    case 'all':
      return {};
    case 'custom':
      return {
        from: customFrom || undefined,
        to: customTo || undefined,
      };
  }
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(
    Number.isFinite(value) ? value : 0,
  );
}

export function formatDecimalMoney(
  amount: string | number,
  currency = 'ETB',
): string {
  const num = typeof amount === 'string' ? Number.parseFloat(amount) : amount;
  const safe = Number.isFinite(num) ? num : 0;
  return `${new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe)} ${currency}`;
}

export function formatWaitingAge(
  oldestPendingAt: string | null,
  now: Date = new Date(),
): { label: string; isWarning: boolean } | null {
  if (!oldestPendingAt) return null;
  const date = new Date(oldestPendingAt);
  if (Number.isNaN(date.getTime())) return null;

  const diffMs = Math.max(0, now.getTime() - date.getTime());
  const totalHours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(totalHours / 24);

  const label =
    days >= 1
      ? `waiting ${days} ${days === 1 ? 'day' : 'days'}`
      : totalHours >= 1
        ? `waiting ${totalHours} ${totalHours === 1 ? 'hour' : 'hours'}`
        : 'waiting < 1 hour';

  return {
    label,
    isWarning: totalHours >= PENDING_AGE_WARNING_HOURS,
  };
}

export function computeDaysLeft(
  expiresAt: string | null,
  now: Date = new Date(),
): number | null {
  if (!expiresAt) return null;
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime())) return null;
  const diffMs = date.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / MS_PER_DAY));
}
