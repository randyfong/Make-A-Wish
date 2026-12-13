import test from "node:test";
import assert from "node:assert/strict";
import { reconcileBudget } from "../budget";
import { exportPlanToMarkdown, isPlanApproved } from "../gatekeeper";
import type { FulfillmentPlan, VendorStepQuote } from "../../types/wish";

function makeSamplePlan(overrides?: Partial<FulfillmentPlan>): FulfillmentPlan {
  return {
    wish_id: "wish_maya_001",
    overall_status: "PENDING",
    profile: {
      wish_id: "wish_maya_001",
      child_alias: "Maya Starlight",
      age: 7,
      wish_prompt: "I want to be an astronaut and visit a quiet planetarium.",
      medical_allergy_notes: "Immunocompromised; avoid crowded indoor spaces.",
      mobility_notes: "Fatigue after 90 minutes; needs quiet rest space.",
      constraint_tags: ["immunocompromised", "low_crowd", "fatigue_90m"],
    },
    extracted_constraints: ["immunocompromised", "low_crowd", "fatigue_90m"],
    safety_flags: [
      {
        id: "flag_1",
        description: "Review medical clearance for private planetarium visit",
        acknowledged: false,
      },
    ],
    steps: [
      {
        step_number: 1,
        title: "Private Planetarium Starlight Tour",
        coordinator_role: "Lead Accessibility Coordinator",
        duration_minutes: 60,
        rest_buffer_minutes: 30,
        accessibility_notes: "Private off-hours entry with quiet rest room.",
        line_items: [
          {
            label: "Coordinator Labor",
            category: "labor",
            quantity: 2,
            unit: "hour",
            unit_price_usd: 120,
            subtotal_usd: 240,
          },
          {
            label: "Private Off-Hours Venue Buyout",
            category: "venue_buyout",
            quantity: 1,
            unit: "flat",
            unit_price_usd: 650,
            subtotal_usd: 650,
            constraint_trigger: "immunocompromised",
          },
        ],
        step_total_usd: 890,
        approval_status: "PENDING_APPROVAL",
      },
    ],
    total_estimated_usd: 890,
    child_keepsake: {
      headline: "Commander Maya's Starlight Mission",
      wish_letter: "Dear Maya, your starship is ready for a quiet journey among the stars!",
      scene_caption: "A cozy planetarium dome glowing with gentle constellations.",
      illustration_prompt: "Warm storybook illustration of a 7-year-old astronaut looking at glowing stars.",
    },
    outreach_drafts: [
      {
        id: "draft_family",
        recipient_type: "family_caregiver",
        subject: "Preview: Maya Starlight's Planetarium Adventure",
        body: "Dear caregiver of Maya Starlight, here is the proposed gentle itinerary.",
        status: "UNSENT",
        approved: false,
      },
    ],
    ...overrides,
  };
}

test("reconcileBudget overrides mismatched LLM totals with deterministic sums", () => {
  const steps: VendorStepQuote[] = [
    {
      step_number: 1,
      title: "Mission Prep",
      coordinator_role: "Coordinator",
      duration_minutes: 60,
      rest_buffer_minutes: 30,
      accessibility_notes: "Step-free access",
      line_items: [
        {
          label: "Labor",
          category: "labor",
          quantity: 2,
          unit: "hour",
          unit_price_usd: 100,
          subtotal_usd: 9999, // wrong LLM value
        },
        {
          label: "Keepsake",
          category: "keepsake",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 75,
          subtotal_usd: 1, // wrong LLM value
        },
      ],
      step_total_usd: 5000, // wrong LLM value
      approval_status: "PENDING_APPROVAL",
    },
  ];

  const result = reconcileBudget(steps);
  assert.equal(result.steps[0].line_items[0].subtotal_usd, 200);
  assert.equal(result.steps[0].line_items[1].subtotal_usd, 75);
  assert.equal(result.steps[0].step_total_usd, 275);
  assert.equal(result.total_estimated_usd, 275);
});

test("exportPlanToMarkdown throws when any flag, step, or draft is unapproved", () => {
  const unapprovedPlan = makeSamplePlan();
  assert.equal(isPlanApproved(unapprovedPlan), false);
  assert.throws(() => exportPlanToMarkdown(unapprovedPlan), /must be explicitly approved/);
});

test("exportPlanToMarkdown succeeds when all flags, steps, and drafts are approved", () => {
  const base = makeSamplePlan();
  const approvedPlan = makeSamplePlan({
    overall_status: "APPROVED",
    safety_flags: base.safety_flags.map((f) => ({ ...f, acknowledged: true })),
    steps: base.steps.map((s) => ({ ...s, approval_status: "APPROVED" })),
    outreach_drafts: base.outreach_drafts.map((d) => ({ ...d, approved: true })),
  });

  assert.equal(isPlanApproved(approvedPlan), true);
  const md = exportPlanToMarkdown(approvedPlan);
  assert.match(md, /# Make-A-Wish Fulfillment Packet: Maya Starlight/);
  assert.match(md, /Total Estimated Budget:\*\* \$890\.00/);
});
