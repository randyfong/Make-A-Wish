import { reconcileBudget } from "@/lib/gatekeeper";
import type {
  FulfillmentPlan,
  VendorStepQuote,
  WishProfile,
} from "@/types/wish";

export interface RawWishSubmission {
  child_alias: string;
  age: number;
  wish_prompt: string;
  medical_allergy_notes: string;
  mobility_notes: string;
}

type ConstraintTag = WishProfile["constraint_tags"][number];

/**
 * Stage 1: intake-structurer
 * Extracts explicit constraint tags from raw medical/mobility/wish notes.
 */
function runIntakeStructurer(input: RawWishSubmission): WishProfile {
  const combined =
    `${input.wish_prompt} ${input.medical_allergy_notes} ${input.mobility_notes}`.toLowerCase();

  const tags: ConstraintTag[] = [];
  if (
    /immuno|chemo|neutropeni|infection|sanitiz|sterile|low[- ]crowd|private/.test(
      combined
    )
  ) {
    tags.push("immunocompromised", "low_crowd");
  }
  if (/fatigue|tired|exhaust|90|60|rest|nap|energy|limit/.test(combined)) {
    tags.push("fatigue_90m", "quiet_space_required");
  }
  if (/stroller|wheelchair|wagon|mobility|walk|tire/.test(combined)) {
    tags.push("stroller_needed", "step_free");
  }
  if (/step[- ]free|ramp|elevator|accessible|ada/.test(combined)) {
    if (!tags.includes("step_free")) tags.push("step_free");
  }
  if (/quiet|sensory|overwhelm|calm/.test(combined)) {
    if (!tags.includes("quiet_space_required")) {
      tags.push("quiet_space_required");
    }
  }

  return {
    wish_id: `wish_${Date.now()}`,
    child_alias: input.child_alias.trim() || "Little Star",
    age: input.age,
    wish_prompt: input.wish_prompt.trim(),
    medical_allergy_notes: input.medical_allergy_notes.trim(),
    mobility_notes: input.mobility_notes.trim(),
    constraint_tags: Array.from(new Set(tags)),
  };
}

/**
 * Stage 2a: care-safety-reviewer
 * Produces extracted constraints and mandatory human-gated safety flags.
 */
function runCareSafetyReviewer(profile: WishProfile): {
  extracted_constraints: string[];
  safety_flags: FulfillmentPlan["safety_flags"];
} {
  const constraints: string[] = [];
  const flags: FulfillmentPlan["safety_flags"] = [];

  if (profile.constraint_tags.includes("immunocompromised")) {
    constraints.push("Private off-hours venue buyout & pre-visit sanitization");
    flags.push({
      id: "flag_medical_clearance",
      description:
        "Review medical clearance and confirm sanitized, low-crowd private entry",
      acknowledged: false,
    });
  }

  if (profile.constraint_tags.includes("fatigue_90m")) {
    constraints.push("90-minute active cap with dedicated quiet rest-room");
    flags.push({
      id: "flag_rest_protocol",
      description:
        "Enforce mandatory 30-minute pause/rest window and quiet room hold",
      acknowledged: false,
    });
  }

  if (
    profile.constraint_tags.includes("stroller_needed") ||
    profile.constraint_tags.includes("step_free")
  ) {
    constraints.push("Verified step-free route & stroller/mobility staging");
    flags.push({
      id: "flag_mobility_route",
      description:
        "Verify step-free access, elevator availability, and stroller staging",
      acknowledged: false,
    });
  }

  if (flags.length === 0) {
    constraints.push("Standard coordinator-supervised pacing & allergy check");
    flags.push({
      id: "flag_general_clearance",
      description:
        "Coordinator must approve full travel, hygiene, and rest-space plan",
      acknowledged: false,
    });
  }

  return { extracted_constraints: constraints, safety_flags: flags };
}

/**
 * Stage 2b: experience-planner
 * Builds 3 concrete experiential steps with deterministic pricing rubric.
 */
function runExperiencePlanner(profile: WishProfile): {
  steps: VendorStepQuote[];
  total_estimated_usd: number;
} {
  const isLowCrowd =
    profile.constraint_tags.includes("immunocompromised") ||
    profile.constraint_tags.includes("low_crowd");
  const hasFatigue = profile.constraint_tags.includes("fatigue_90m");
  const hasMobility =
    profile.constraint_tags.includes("stroller_needed") ||
    profile.constraint_tags.includes("step_free");

  const venueBase = 260;
  const venueBuyoutPrice = isLowCrowd ? venueBase * 2.5 : venueBase;

  const rawSteps: VendorStepQuote[] = [
    {
      step_number: 1,
      title: "Private Welcome & Custom Keepsake Prep",
      coordinator_role: "Lead Wish Coordinator & Keepsake Artisan",
      duration_minutes: 45,
      rest_buffer_minutes: hasFatigue ? 25 : 15,
      accessibility_notes: hasMobility
        ? "Curbside step-free arrival with stroller staging"
        : "Calm private check-in away from main lobby",
      line_items: [
        {
          label: "Wish Coordinator Prep & Welcome (2hr min)",
          category: "labor",
          quantity: 2,
          unit: "hour",
          unit_price_usd: 110,
          subtotal_usd: 220,
        },
        {
          label: "Custom Keepsake Welcome Pack",
          category: "keepsake",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 95,
          subtotal_usd: 95,
        },
      ],
      step_total_usd: 0,
      approval_status: "PENDING_APPROVAL",
    },
    {
      step_number: 2,
      title: `Core Wish Adventure: ${profile.wish_prompt.slice(0, 42)}${
        profile.wish_prompt.length > 42 ? "…" : ""
      }`,
      coordinator_role: "Venue Experience Director & Accessibility Lead",
      duration_minutes: hasFatigue ? 75 : 90,
      rest_buffer_minutes: hasFatigue ? 30 : 20,
      accessibility_notes: isLowCrowd
        ? "Private off-hours buyout with pre-arrival sanitization"
        : "Reserved low-traffic sensory-friendly window",
      line_items: [
        {
          label: isLowCrowd
            ? "Private Off-Hours Venue Buyout (2.5x)"
            : "Reserved Venue Experience Slot",
          category: "venue_buyout",
          quantity: 1,
          unit: "flat",
          unit_price_usd: venueBuyoutPrice,
          subtotal_usd: venueBuyoutPrice,
          constraint_trigger: isLowCrowd ? "immunocompromised / low_crowd" : undefined,
        },
        {
          label: "Experience Director & Specialist (2hr)",
          category: "labor",
          quantity: 2,
          unit: "hour",
          unit_price_usd: 135,
          subtotal_usd: 270,
        },
        {
          label: isLowCrowd
            ? "Sanitization & Private Entry Protocol"
            : "Accessibility & Quiet Space Hold",
          category: "accessibility_hygiene",
          quantity: 1,
          unit: "flat",
          unit_price_usd: isLowCrowd ? 125 : 100,
          subtotal_usd: isLowCrowd ? 125 : 100,
          constraint_trigger: isLowCrowd
            ? "immunocompromised"
            : "quiet_space_required",
        },
      ],
      step_total_usd: 0,
      approval_status: "PENDING_APPROVAL",
    },
    {
      step_number: 3,
      title: "Quiet Celebration & Memory Keepsake Finale",
      coordinator_role: "Family Care Liaison & Photographer",
      duration_minutes: 40,
      rest_buffer_minutes: 20,
      accessibility_notes:
        "Seated celebration in dedicated quiet lounge with step-free exit",
      line_items: [
        {
          label: "Quiet Lounge Rest-Room Hold",
          category: "accessibility_hygiene",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 110,
          subtotal_usd: 110,
          constraint_trigger: hasFatigue ? "fatigue_90m" : undefined,
        },
        {
          label: "Framed Memory Keepsake & Story Card",
          category: "keepsake",
          quantity: 1,
          unit: "flat",
          unit_price_usd: 85,
          subtotal_usd: 85,
        },
      ],
      step_total_usd: 0,
      approval_status: "PENDING_APPROVAL",
    },
  ];

  return reconcileBudget(rawSteps);
}

/**
 * Stage 3: story-illustrator
 * Generates warm, jargon-free child-facing narrative & illustration prompt.
 */
function runStoryIllustrator(
  profile: WishProfile
): FulfillmentPlan["child_keepsake"] {
  const alias = profile.child_alias;
  return {
    headline: `${alias}'s Starlight Wish Adventure`,
    wish_letter: `Dear ${alias}, your wish to "${profile.wish_prompt}" has been heard by the stars! A special, cozy adventure is being prepared just for you—with plenty of time to explore, smile, and rest whenever you like.`,
    scene_caption: `${alias} (age ${profile.age}) steps into a warm, magical storybook scene made just for their wish.`,
    illustration_prompt: `Warm children's storybook illustration of a smiling ${profile.age}-year-old child (${alias}) experiencing "${profile.wish_prompt}", soft golden starlight, gentle watercolor textures, cozy and magical atmosphere, no text.`,
  };
}

/**
 * Stage 4: outreach-drafter
 * Generates UNSENT alias-only caregiver & redacted vendor drafts.
 */
function runOutreachDrafter(
  profile: WishProfile,
  steps: VendorStepQuote[]
): FulfillmentPlan["outreach_drafts"] {
  const alias = profile.child_alias;
  const stepSummary = steps
    .map((s) => `${s.step_number}. ${s.title} (${s.duration_minutes}m)`)
    .join("\n");

  return [
    {
      id: `draft_caregiver_${Date.now()}`,
      recipient_type: "family_caregiver",
      subject: `Draft (UNSENT): Proposed Wish Plan for ${alias}`,
      body: `Dear caregiver of ${alias},\n\nWe have drafted a 3-step wish itinerary tailored to ${alias}'s comfort and pacing:\n${stepSummary}\n\nAll medical and mobility notes remain strictly private until coordinator approval. Please let us know if these rest windows work for your family.`,
      status: "UNSENT",
      approved: false,
    },
    {
      id: `draft_vendor_${Date.now() + 1}`,
      recipient_type: "venue_vendor",
      subject: `Draft (DO NOT SEND): Private Accessibility & Venue Inquiry (${alias})`,
      body: `Hello,\n\nWe are coordinating a private, low-crowd wish experience for a ${profile.age}-year-old guest (${alias}). Could you confirm availability for a private off-hours window with step-free access and a quiet rest space?\n\nNo personal or contact details are shared in this draft.`,
      status: "UNSENT",
      approved: false,
    },
  ];
}

/**
 * Executes the full multi-agent pipeline and returns a validated FulfillmentPlan.
 */
export function runWishAgentPipeline(
  input: RawWishSubmission
): FulfillmentPlan {
  const profile = runIntakeStructurer(input);
  const { extracted_constraints, safety_flags } =
    runCareSafetyReviewer(profile);
  const { steps, total_estimated_usd } = runExperiencePlanner(profile);
  const child_keepsake = runStoryIllustrator(profile);
  const outreach_drafts = runOutreachDrafter(profile, steps);

  return {
    wish_id: profile.wish_id,
    overall_status: "PENDING",
    profile,
    extracted_constraints,
    safety_flags,
    steps,
    total_estimated_usd,
    child_keepsake,
    outreach_drafts,
  };
}
