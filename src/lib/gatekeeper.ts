import type { FulfillmentPlan } from "../types/wish";

/**
 * Returns true only when every safety flag is acknowledged, every vendor step
 * is approved, and every outreach draft is approved.
 */
export function isPlanApproved(plan: FulfillmentPlan): boolean {
  const allSafetyAcknowledged = plan.safety_flags.every(
    (flag) => flag.acknowledged === true
  );
  const allStepsApproved = plan.steps.every(
    (step) => step.approval_status === "APPROVED"
  );
  const allDraftsApproved = plan.outreach_drafts.every(
    (draft) => draft.approved === true
  );

  return allSafetyAcknowledged && allStepsApproved && allDraftsApproved;
}

/**
 * Exports an approved FulfillmentPlan into a Markdown packet.
 * Throws if any safety flag, step, or outreach draft is unapproved.
 */
export function exportPlanToMarkdown(plan: FulfillmentPlan): string {
  if (!isPlanApproved(plan)) {
    throw new Error(
      "Cannot export plan: all safety flags, vendor steps, and outreach drafts must be explicitly approved."
    );
  }

  const lines: string[] = [
    `# Make-A-Wish Fulfillment Packet: ${plan.profile.child_alias}`,
    "",
    `- **Wish ID:** ${plan.wish_id}`,
    `- **Age:** ${plan.profile.age}`,
    `- **Status:** APPROVED`,
    `- **Total Estimated Budget:** $${plan.total_estimated_usd.toFixed(2)}`,
    "",
    "## Extracted Constraints",
    ...plan.extracted_constraints.map((c) => `- ${c}`),
    "",
    "## Safety Flags (Acknowledged)",
    ...plan.safety_flags.map((f) => `- [x] ${f.description} (${f.id})`),
    "",
    "## Child Keepsake",
    `### ${plan.child_keepsake.headline}`,
    "",
    plan.child_keepsake.wish_letter,
    "",
    `**Scene Caption:** ${plan.child_keepsake.scene_caption}`,
    "",
    `**Illustration Prompt:** ${plan.child_keepsake.illustration_prompt}`,
    "",
    "## Experiential Steps",
    ...plan.steps.flatMap((step) => [
      `### Step ${step.step_number}: ${step.title}`,
      `- **Coordinator Role:** ${step.coordinator_role}`,
      `- **Duration:** ${step.duration_minutes} min (+ ${step.rest_buffer_minutes} min rest buffer)`,
      `- **Accessibility:** ${step.accessibility_notes}`,
      `- **Step Total:** $${step.step_total_usd.toFixed(2)}`,
      ...step.line_items.map(
        (item) =>
          `  - ${item.label} (${item.category}): ${item.quantity} ${item.unit} × $${item.unit_price_usd.toFixed(2)} = $${item.subtotal_usd.toFixed(2)}`
      ),
      "",
    ]),
    "## Outreach Drafts (UNSENT — Ready for Manual Send)",
    ...plan.outreach_drafts.flatMap((draft) => [
      `### ${draft.recipient_type}: ${draft.subject}`,
      `Status: ${draft.status} | Approved: ${draft.approved}`,
      "",
      draft.body,
      "",
    ]),
  ];

  return lines.join("\n");
}
