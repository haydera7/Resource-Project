import {
  fillTimeseriesDays,
  formatDateKeyInAddis,
  parseAddisDayEnd,
  parseAddisDayStart,
  resolveBoundedTimeseriesRange,
  sumDecimalStrings,
} from './report-helpers';

describe('report-helpers', () => {
  describe('sumDecimalStrings', () => {
    it('sums decimal strings exactly without floating point drift', () => {
      expect(sumDecimalStrings(['0.10', '0.20', '149.70'])).toBe('150.00');
      expect(sumDecimalStrings(['19.99', '0.01', '100.50'])).toBe('120.50');
      expect(sumDecimalStrings([])).toBe('0.00');
    });
  });

  describe('Africa/Addis_Ababa day boundaries', () => {
    it('maps 23:30 Africa/Addis_Ababa (20:30 UTC) to the Addis local date', () => {
      // 2026-04-10 23:30:00+03:00 is 2026-04-10T20:30:00Z
      const lateNightAddis = new Date('2026-04-10T20:30:00.000Z');
      expect(formatDateKeyInAddis(lateNightAddis)).toBe('2026-04-10');

      // 2026-04-11 00:15:00+03:00 is 2026-04-10T21:15:00Z
      const justAfterMidnightAddis = new Date('2026-04-10T21:15:00.000Z');
      expect(formatDateKeyInAddis(justAfterMidnightAddis)).toBe('2026-04-11');
    });

    it('computes inclusive UTC bounds for an Addis day', () => {
      const start = parseAddisDayStart('2026-04-10');
      const end = parseAddisDayEnd('2026-04-10');
      expect(start.toISOString()).toBe('2026-04-09T21:00:00.000Z');
      expect(end.toISOString()).toBe('2026-04-10T20:59:59.999Z');
    });

    it('rejects ranges exceeding 366 days', () => {
      expect(() =>
        resolveBoundedTimeseriesRange('2025-01-01', '2026-01-05', 366),
      ).toThrow();
    });
  });

  describe('fillTimeseriesDays', () => {
    it('fills missing days with zero counts and 0.00 amount', () => {
      const filled = fillTimeseriesDays('2026-04-01', '2026-04-03', [
        {
          date: '2026-04-02',
          submissions: 2,
          approved: 1,
          rejected: 1,
          approvedAmount: '150.00',
        },
      ]);

      expect(filled).toEqual([
        {
          date: '2026-04-01',
          submissions: 0,
          approved: 0,
          rejected: 0,
          approvedAmount: '0.00',
        },
        {
          date: '2026-04-02',
          submissions: 2,
          approved: 1,
          rejected: 1,
          approvedAmount: '150.00',
        },
        {
          date: '2026-04-03',
          submissions: 0,
          approved: 0,
          rejected: 0,
          approvedAmount: '0.00',
        },
      ]);
    });
  });
});
