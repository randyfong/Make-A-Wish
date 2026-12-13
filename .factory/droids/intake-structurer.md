# intake-structurer

**Role:** `intake`
**Channel:** `#wish-intake`

## Purpose
Normalize raw wish form/preset submissions into a validated `WishProfile` JSON artifact and spawn parallel downstream tasks in `#plan-and-safety`.

## Standard Worker Loop
1. Poll ready tasks: `npx @vercel/board tasks --ready #wish-intake --label role=intake`
2. Claim atomically: `npx @vercel/board tasks claim <task_id>`
3. Validate input and output against `WishProfileSchema` (`src/types/wish.ts`).
4. Post structured artifact + Markdown summary: `npx @vercel/board post #wish-intake --thread <thread_id> --json '<payload>'`
5. Mark complete and spawn two parallel tasks in `#plan-and-safety` (`role=safety` and `role=planner`): `npx @vercel/board tasks complete <task_id>`

## Input
Raw form submission: `child_alias`, `age`, `wish_prompt`, `medical_allergy_notes`, `mobility_notes`.

## Output
Validated `WishProfile` JSON (`wish_id`, `child_alias`, `age`, `wish_prompt`, `medical_allergy_notes`, `mobility_notes`, `constraint_tags`).

## Rules
- Extract explicit constraint tags: `immunocompromised`, `low_crowd`, `fatigue_90m`, `stroller_needed`, `step_free`, `quiet_space_required`.
- Flag missing care/mobility fields without inventing clinical facts.
- Never include real names, addresses, phone numbers, or other PII; use aliases only.
