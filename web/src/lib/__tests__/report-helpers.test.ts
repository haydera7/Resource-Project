import { describe, expect, it } from 'vitest';
import {
  computeDaysLeft,
  formatAddisDateKey,
  formatDecimalMoney,
  formatNumber,
  formatWaitingAge,
  getAddisDayEndIso,
  getAddisDayStartIso,
  PENDING_AGE_WARNING_HOURS,
  resolvePresetDateRange,
} from '@/lib/report-helpers';

describe('report-helpers', () => {
  it('computes start and end of day in Africa/Addis_Ababa (UTC+3)', () => {
    expect(getAddisDayStartIso('2026-04-10')).toBe('2026-04-09T21:00:00.000Z');
    expect(getAddisDayEndIso('2026-04-10')).toBe('2026-04-10T20:59:59.999Z');

    // 2026-04-10T21:30:00Z is 2026-04-11 00:30:00+03:00 in Addis
    expect(formatAddisDateKey(new Date('2026-04-10T21:30:00.000Z'))).toBe(
      '2026-04-11',
    );
  });

  it('resolves date range presets in Addis time', () => {
    // 2026-04-15 12:00 UTC -> 2026-04-15 15:00 Addis
    const now = new Date('2026-04-15T12:00:00.000Z');

    expect(resolvePresetDateRange('today', now)).toEqual({
      from: '2026-04-15',
      to: '2026-04-15',
    });
    expect(resolvePresetDateRange('last7', now)).toEqual({
      from: '2026-04-09',
      to: '2026-04-15',
    });
    expect(resolvePresetDateRange('last30', now)).toEqual({
      from: '2026-03-17',
      to: '2026-04-15',
    });
    expect(resolvePresetDateRange('thisMonth', now)).toEqual({
      from: '2026-04-01',
      to: '2026-04-15',
    });
    expect(resolvePresetDateRange('all', now)).toEqual({});
    expect(
      resolvePresetDateRange('custom', now, '2026-01-01', '2026-01-31'),
    ).toEqual({
      from: '2026-01-01',
      to: '2026-01-31',
    });
  });

  it('formats numbers, decimal money, waiting age, and days left', () => {
    expect(formatNumber(12345)).toBe('12,345');
    expect(formatDecimalMoney('1500.5', 'ETB')).toBe('1,500.50 ETB');

    const now = new Date('2026-04-15T12:00:00.000Z');
    const recent = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
    expect(formatWaitingAge(recent, now)).toEqual({
      label: 'waiting 2 hours',
      isWarning: false,
    });

    const old = new Date(
      now.getTime() - (PENDING_AGE_WARNING_HOURS + 24) * 60 * 60 * 1000,
    ).toISOString();
    expect(formatWaitingAge(old, now)).toEqual({
      label: 'waiting 2 days',
      isWarning: true,
    });

    const exp = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString();
    expect(computeDaysLeft(exp, now)).toBe(5);
    expect(computeDaysLeft(null, now)).toBeNull();
  });
});
