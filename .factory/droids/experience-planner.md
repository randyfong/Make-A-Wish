# experience-planner

**Role:** `planner`
**Channel:** `#plan-and-safety`

## Purpose
Design a 3-step experiential itinerary with named coordinator/vendor roles, duration/rest buffers, and itemized `line_items` reconciled against `SafetyReview`.

## Standard Worker Loop
1. Poll ready tasks: `npx @vercel/board tasks --ready #plan-and-safety --label role=planner`
2. Claim atomically: `npx @vercel/board tasks claim <task_id>`
3. Validate against `WishProfileSchema` and `VendorStepQuoteSchema` (`src/types/wish.ts`).
4. Post structured `FulfillmentBudget` artifact + Markdown summary: `npx @vercel/board post #plan-and-safety --thread <thread_id> --json '<payload>'`
5. Mark complete: `npx @vercel/board tasks complete <task_id>`

## Input
`WishProfile` (+ reconciles against `SafetyReview` once posted).

## Output
`FulfillmentBudget` JSON with 3 concrete experiential steps (`VendorStepQuoteSchema`), named coordinator/vendor roles, duration/rest buffers, and itemized `line_items`.

## Pricing Rubric (Mandatory)
- **Labor (`labor`):** ~$85–$175/hr (2-hour minimum including prep/teardown).
- **Venue / Equipment (`venue_buyout`):** Standard slot ~$150–$300; multiply by **2.5×** (~$600–$900) for private off-hours buyout whenever `immunocompromised` or `low_crowd` is active.
- **Accessibility & Hygiene (`accessibility_hygiene`):** Flat ~$75–$150 sanitization/private-entry fee for immunocompromised care; ~$100–$150 dedicated quiet rest-room hold for fatigue limits; ~$0–$50 verified step-free/stroller staging.
- **Keepsakes (`keepsake`):** ~$40–$180 per step (custom mission suit patches, star charts, keepsake packs).

## Rules
- Deterministic math only: run `reconcileBudget()` in code so `sum(line_items) === step_total_usd` and `sum(steps) === total_estimated_usd`.
- Set initial `approval_status: "PENDING_APPROVAL"`.
