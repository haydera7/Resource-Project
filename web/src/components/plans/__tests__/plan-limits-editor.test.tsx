import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { PlanLimitsEditor } from '@/components/plans/plan-limits-editor';
import { PlanLimitRowInput } from '@/lib/plan-schemas';
import { ALL_PLAN_LIMIT_TYPES } from '@/types/plans';

function TestWrapper() {
  const [rows, setRows] = useState<PlanLimitRowInput[]>(
    ALL_PLAN_LIMIT_TYPES.map((limitType) => ({
      limitType,
      canAccess: true,
      unlimited: false,
      maxItems: 5,
    })),
  );

  return <PlanLimitsEditor value={rows} onChange={setRows} />;
}

describe('PlanLimitsEditor', () => {
  it('disables Unlimited and Max items when Allow access is switched off, and clears Max items when Unlimited is checked', () => {
    render(<TestWrapper />);

    const videoSwitch = screen.getByRole('switch', {
      name: /allow access for videos/i,
    });
    const videoUnlimited = screen.getByRole('checkbox', {
      name: /unlimited for videos/i,
    });
    const videoMax = screen.getByRole('spinbutton', {
      name: /max items for videos/i,
    });

    expect(videoUnlimited).toBeEnabled();
    expect(videoMax).toBeEnabled();
    expect(videoMax).toHaveValue(5);

    // Check Unlimited -> clears and disables Max items
    fireEvent.click(videoUnlimited);
    expect(videoMax).toBeDisabled();
    expect(videoMax).toHaveValue(null);

    // Turn Allow access off -> disables both Unlimited and Max items
    fireEvent.click(videoSwitch);
    expect(videoSwitch).toHaveAttribute('aria-checked', 'false');
    expect(videoUnlimited).toBeDisabled();
    expect(videoMax).toBeDisabled();
  });
});
