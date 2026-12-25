import { BadRequestException } from '@nestjs/common';

export const ADDIS_TIMEZONE = 'Africa/Addis_Ababa';
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface AddisDateBounds {
  fromDateKey: string;
  toDateKey: string;
  fromUtc: Date;
  toUtc: Date;
}

export interface TimeseriesDayRow {
  date: string;
  submissions: number;
  approved: number;
  rejected: number;
  approvedAmount: string;
}

export function formatDateKeyInAddis(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ADDIS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function parseAddisDayStart(dateKey: string): Date {
  if (!DATE_ONLY_REGEX.test(dateKey)) {
    throw new BadRequestException(
      `Invalid date "${dateKey}". Expected YYYY-MM-DD format.`,
    );
  }
  const date = new Date(`${dateKey}T00:00:00.000+03:00`);
  if (Number.isNaN(date.getTime()) || formatDateKeyInAddis(date) !== dateKey) {
    throw new BadRequestException(`Invalid calendar date "${dateKey}".`);
  }
  return date;
}

export function parseAddisDayEnd(dateKey: string): Date {
  if (!DATE_ONLY_REGEX.test(dateKey)) {
    throw new BadRequestException(
      `Invalid date "${dateKey}". Expected YYYY-MM-DD format.`,
    );
  }
  const date = new Date(`${dateKey}T23:59:59.999+03:00`);
  if (Number.isNaN(date.getTime()) || formatDateKeyInAddis(date) !== dateKey) {
    throw new BadRequestException(`Invalid calendar date "${dateKey}".`);
  }
  return date;
}

export function resolveOptionalAddisRange(
  from?: string,
  to?: string,
): { fromUtc?: Date; toUtc?: Date } {
  const fromUtc = from ? parseAddisDayStart(from) : undefined;
  const toUtc = to ? parseAddisDayEnd(to) : undefined;

  if (fromUtc && toUtc && fromUtc.getTime() > toUtc.getTime()) {
    throw new BadRequestException('`from` date must not be after `to` date.');
  }

  return { fromUtc, toUtc };
}

export function resolveBoundedTimeseriesRange(
  from?: string,
  to?: string,
  maxDays = 366,
): AddisDateBounds {
  const todayKey = formatDateKeyInAddis(new Date());
  const toDateKey = to ?? todayKey;
  const toUtc = parseAddisDayEnd(toDateKey);

  let fromDateKey: string;
  if (from) {
    fromDateKey = from;
  } else {
    const defaultStart = new Date(toUtc.getTime() - 29 * MS_PER_DAY);
    fromDateKey = formatDateKeyInAddis(defaultStart);
  }

  const fromUtc = parseAddisDayStart(fromDateKey);
  if (fromUtc.getTime() > toUtc.getTime()) {
    throw new BadRequestException('`from` date must not be after `to` date.');
  }

  const dayCount =
    Math.floor((toUtc.getTime() - fromUtc.getTime()) / MS_PER_DAY) + 1;
  if (dayCount > maxDays) {
    throw new BadRequestException(
      `Date range cannot exceed ${maxDays} days (requested ${dayCount} days).`,
    );
  }

  return { fromDateKey, toDateKey, fromUtc, toUtc };
}

export function sumDecimalStrings(values: readonly string[]): string {
  let totalCents = 0n;
  for (const raw of values) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const negative = trimmed.startsWith('-');
    const unsigned = negative ? trimmed.slice(1) : trimmed;
    const [wholePart, fracPart = ''] = unsigned.split('.');
    const paddedFrac = `${fracPart}00`.slice(0, 2);
    const cents = BigInt(wholePart || '0') * 100n + BigInt(paddedFrac || '0');
    totalCents += negative ? -cents : cents;
  }

  const isNegative = totalCents < 0n;
  const absCents = isNegative ? -totalCents : totalCents;
  const whole = absCents / 100n;
  const cents = (absCents % 100n).toString().padStart(2, '0');
  return `${isNegative ? '-' : ''}${whole}.${cents}`;
}

export function fillTimeseriesDays(
  fromDateKey: string,
  toDateKey: string,
  rows: readonly TimeseriesDayRow[],
): TimeseriesDayRow[] {
  const byDate = new Map<string, TimeseriesDayRow>();
  for (const row of rows) {
    byDate.set(row.date, row);
  }

  const result: TimeseriesDayRow[] = [];
  let cursor = parseAddisDayStart(fromDateKey);
  const end = parseAddisDayStart(toDateKey);

  while (cursor.getTime() <= end.getTime()) {
    const key = formatDateKeyInAddis(cursor);
    const existing = byDate.get(key);
    result.push(
      existing ?? {
        date: key,
        submissions: 0,
        approved: 0,
        rejected: 0,
        approvedAmount: '0.00',
      },
    );
    cursor = new Date(cursor.getTime() + MS_PER_DAY);
  }

  return result;
}
