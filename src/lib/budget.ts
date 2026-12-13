import type { VendorStepQuote } from "../types/wish";

function roundUsd(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/**
 * Deterministically recomputes each line item's subtotal, each step's total,
 * and the overall estimated total, overriding any LLM-supplied sums.
 */
export function reconcileBudget(steps: VendorStepQuote[]): {
  steps: VendorStepQuote[];
  total_estimated_usd: number;
} {
  const reconciledSteps: VendorStepQuote[] = steps.map((step) => {
    const line_items = step.line_items.map((item) => ({
      ...item,
      subtotal_usd: roundUsd(item.quantity * item.unit_price_usd),
    }));

    const step_total_usd = roundUsd(
      line_items.reduce((sum, item) => sum + item.subtotal_usd, 0)
    );

    return {
      ...step,
      line_items,
      step_total_usd,
    };
  });

  const total_estimated_usd = roundUsd(
    reconciledSteps.reduce((sum, step) => sum + step.step_total_usd, 0)
  );

  return {
    steps: reconciledSteps,
    total_estimated_usd,
  };
}
