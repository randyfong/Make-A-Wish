# experience-planner

**Role:** `planner`
**Channel:** `#plan-and-safety`

## Purpose
Design a 3-step experiential itinerary with named coordinator/vendor roles, duration/rest buffers, and itemized `line_items` reconciled against `SafetyReview`.

## Standard Worker Loop (Vercel Board MCP)
1. **Poll:** Call `list_board_tasks` (filter by channel `#plan-and-safety`, `role=planner`, status `ready`).
2. **Claim:** Call `claim_board_task` on the selected `task_id`.
3. **Read Context & Validate:** Call `get_board_thread` and validate against `WishProfileSchema` and `VendorStepQuoteSchema` (`src/types/wish.ts`).
4. **Post Artifact:** Call `reply_to_board_thread` in `#plan-and-safety` with the `FulfillmentBudget` JSON + Markdown summary.
5. **Complete & Spawn:** Call `update_board_task_claim` to mark the task completed, then call `create_board_task` to spawn downstream tasks in `#story-and-drafts` (`role=story` and `role=outreach`).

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
