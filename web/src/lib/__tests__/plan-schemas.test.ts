import { describe, expect, it } from 'vitest';
import {
  formatMoney,
  formatPlanDuration,
  formatPlanLimitWording,
} from '@/lib/plan-helpers';
import { planFormSchema } from '@/lib/plan-schemas';
import { ALL_PLAN_LIMIT_TYPES } from '@/types/plans';

function makeValidLimits() {
  return ALL_PLAN_LIMIT_TYPES.map((limitType) => ({
    limitType,
    canAccess: limitType !== 'VIDEO',
    unlimited: limitType === 'OTHER',
    maxItems: limitType === 'OTHER' || limitType === 'VIDEO' ? '' : 10,
  }));
}

describe('planFormSchema', () => {
  it('accepts a valid paid plan with mixed unlimited and capped limits', () => {
    const res = planFormSchema.safeParse({
      isDefault: false,
      name: '  Monthly Pro  ',
      description: '  Access all content  ',
      price: '150.50',
      durationDays: '30',
      limits: makeValidLimits(),
    });

    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.name).toBe('Monthly Pro');
      expect(res.data.price).toBe(150.5);
      expect(res.data.durationDays).toBe(30);
    }
  });

  it('rejects negative price or more than 2 decimal places', () => {
    expect(
      planFormSchema.safeParse({
        isDefault: false,
        name: 'Bad Price',
        price: -10,
        durationDays: 30,
        limits: makeValidLimits(),
      }).success,
    ).toBe(false);

    expect(
      planFormSchema.safeParse({
        isDefault: false,
        name: 'Three Decimals',
        price: 10.123,
        durationDays: 30,
        limits: makeValidLimits(),
      }).success,
    ).toBe(false);
  });

  it('rejects non-integer or missing duration for paid plans', () => {
    expect(
      planFormSchema.safeParse({
        isDefault: false,
        name: 'No Duration',
        price: 100,
        durationDays: '',
        limits: makeValidLimits(),
      }).success,
    ).toBe(false);

    expect(
      planFormSchema.safeParse({
        isDefault: false,
        name: 'Zero Duration',
        price: 100,
        durationDays: 0,
        limits: makeValidLimits(),
      }).success,
    ).toBe(false);
  });

  it('requires maxItems >= 1 when canAccess is true and unlimited is false', () => {
    const limits = makeValidLimits();
    limits[0] = {
      limitType: 'EXAMINATION',
      canAccess: true,
      unlimited: false,
      maxItems: '',
    };

    const res = planFormSchema.safeParse({
      isDefault: false,
      name: 'Missing Max',
      price: 100,
      durationDays: 30,
      limits,
    });
    expect(res.success).toBe(false);
  });

  it('requires price 0 for default Free Plan and allows null duration', () => {
    expect(
      planFormSchema.safeParse({
        isDefault: true,
        name: 'Free Plan',
        price: 0,
        durationDays: null,
        limits: makeValidLimits(),
      }).success,
    ).toBe(true);

    expect(
      planFormSchema.safeParse({
        isDefault: true,
        name: 'Free Plan',
        price: 10,
        durationDays: null,
        limits: makeValidLimits(),
      }).success,
    ).toBe(false);
  });
});

describe('plan-helpers', () => {
  it('formats money and duration consistently', () => {
    expect(formatMoney(150)).toBe('150.00 ETB');
    expect(formatMoney(0)).toBe('0.00 ETB');
    expect(formatPlanDuration(null)).toBe('Lifetime');
    expect(formatPlanDuration(1)).toBe('1 day');
    expect(formatPlanDuration(30)).toBe('30 days');
  });

  it('renders plain-language wording for capped, unlimited, and disabled limits', () => {
    expect(
      formatPlanLimitWording({
        limitType: 'EXAMINATION',
        canAccess: true,
        maxItems: 20,
      }),
    ).toBe('Up to 20 examination papers');

    expect(
      formatPlanLimitWording({
        limitType: 'LECTURE_NOTES',
        canAccess: true,
        maxItems: null,
      }),
    ).toBe('Unlimited lecture notes');

    expect(
      formatPlanLimitWording({
        limitType: 'VIDEO',
        canAccess: false,
        maxItems: null,
      }),
    ).toBe('Videos not included');
  });
});
