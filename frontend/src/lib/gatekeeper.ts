import type { FulfillmentPlan, VendorStepQuote } from "@/types/wish";

export function reconcileBudget(steps: VendorStepQuote[]): {
  steps: VendorStepQuote[];
  total_estimated_usd: number;
} {
  const reconciledSteps = steps.map((step) => {
    const reconciledItems = step.line_items.map((item) => ({
      ...item,
      subtotal_usd: Math.round(item.quantity * item.unit_price_usd * 100) / 100,
    }));

    const stepTotal =
      Math.round(
        reconciledItems.reduce((sum, item) => sum + item.subtotal_usd, 0) * 100
      ) / 100;

    return {
      ...step,
      line_items: reconciledItems,
      step_total_usd: stepTotal,
    };
  });

  const totalEstimated =
    Math.round(
      reconciledSteps.reduce((sum, step) => sum + step.step_total_usd, 0) * 100
    ) / 100;

  return {
    steps: reconciledSteps,
    total_estimated_usd: totalEstimated,
  };
}

export function isPlanApproved(plan: FulfillmentPlan): boolean {
  const allFlagsAcknowledged = plan.safety_flags.every((f) => f.acknowledged);
  const allStepsApproved = plan.steps.every(
    (s) => s.approval_status === "APPROVED"
  );
  const allDraftsApproved = plan.outreach_drafts.every((d) => d.approved);
  return allFlagsAcknowledged && allStepsApproved && allDraftsApproved;
}

export function exportPlanToMarkdown(plan: FulfillmentPlan): string {
  if (!isPlanApproved(plan)) {
    throw new Error(
      "Cannot export plan: all safety flags, vendor steps, and outreach drafts must be approved."
    );
  }

  return [
    `# Make a Wish — Approved Fulfillment Brief`,
    `**Child Alias:** ${plan.profile.child_alias} (Age ${plan.profile.age})`,
    `**Estimated Total:** $${plan.total_estimated_usd.toLocaleString()}`,
    `**Gate Status:** APPROVED`,
    ``,
    `## Steps`,
    ...plan.steps.map(
      (s) =>
        `- **Step ${s.step_number}: ${s.title}** ($${s.step_total_usd.toLocaleString()}) — ${s.coordinator_role} (${s.duration_minutes}m + ${s.rest_buffer_minutes}m rest)`
    ),
    ``,
    `## Safety Flags (All Acknowledged)`,
    ...plan.safety_flags.map((f) => `- [x] ${f.description}`),
    ``,
    `## Child Keepsake`,
    `**${plan.child_keepsake.headline}**`,
    plan.child_keepsake.wish_letter,
  ].join("\n");
}
