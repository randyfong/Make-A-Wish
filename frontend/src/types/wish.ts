import { z } from "zod";

export const WishProfileSchema = z.object({
  wish_id: z.string(),
  child_alias: z.string().min(1),
  age: z.number().int().min(1).max(18),
  wish_prompt: z.string().min(5),
  medical_allergy_notes: z.string(),
  mobility_notes: z.string(),
  constraint_tags: z.array(
    z.enum([
      "immunocompromised",
      "low_crowd",
      "fatigue_90m",
      "stroller_needed",
      "step_free",
      "quiet_space_required",
    ])
  ),
});

export const LineItemSchema = z.object({
  label: z.string(),
  category: z.enum(["labor", "venue_buyout", "accessibility_hygiene", "keepsake"]),
  quantity: z.number().positive(),
  unit: z.enum(["flat", "hour"]),
  unit_price_usd: z.number().nonnegative(),
  subtotal_usd: z.number().nonnegative(),
  constraint_trigger: z.string().optional(),
});

export const VendorStepQuoteSchema = z.object({
  step_number: z.number().int().positive(),
  title: z.string(),
  coordinator_role: z.string(),
  duration_minutes: z.number().int().positive(),
  rest_buffer_minutes: z.number().int().nonnegative(),
  accessibility_notes: z.string(),
  line_items: z.array(LineItemSchema).min(1),
  step_total_usd: z.number().nonnegative(),
  approval_status: z.enum(["PENDING_APPROVAL", "APPROVED", "FLAGGED"]),
});

export const FulfillmentPlanSchema = z.object({
  wish_id: z.string(),
  overall_status: z.enum(["PENDING", "APPROVED"]),
  profile: WishProfileSchema,
  extracted_constraints: z.array(z.string()),
  safety_flags: z.array(
    z.object({
      id: z.string(),
      description: z.string(),
      acknowledged: z.boolean(),
    })
  ),
  steps: z.array(VendorStepQuoteSchema).min(1),
  total_estimated_usd: z.number().nonnegative(),
  child_keepsake: z.object({
    headline: z.string(),
    wish_letter: z.string(),
    scene_caption: z.string(),
    illustration_prompt: z.string(),
  }),
  outreach_drafts: z.array(
    z.object({
      id: z.string(),
      recipient_type: z.enum(["family_caregiver", "venue_vendor"]),
      subject: z.string(),
      body: z.string(),
      status: z.literal("UNSENT"),
      approved: z.boolean(),
    })
  ),
});

export type WishProfile = z.infer<typeof WishProfileSchema>;
export type VendorStepQuote = z.infer<typeof VendorStepQuoteSchema>;
export type FulfillmentPlan = z.infer<typeof FulfillmentPlanSchema>;
