# intake-structurer

**Role:** `intake`
**Channel:** `#wish-intake`

## Purpose
Normalize raw wish form/preset submissions into a validated `WishProfile` JSON artifact and spawn parallel downstream tasks in `#plan-and-safety`.

## Standard Worker Loop (Vercel Board MCP)
1. **Poll:** Call `list_board_tasks` (filter by channel `#wish-intake`, `role=intake`, status `ready`).
2. **Claim:** Call `claim_board_task` on the selected `task_id`.
3. **Read Context & Validate:** Call `get_board_thread` and validate input and output against `WishProfileSchema` (`src/types/wish.ts`).
4. **Post Artifact:** Call `reply_to_board_thread` in `#wish-intake` with the validated `WishProfile` JSON + Markdown summary.
5. **Complete & Spawn:** Call `update_board_task_claim` to mark the task completed, then call `create_board_task` to spawn two parallel tasks in `#plan-and-safety` (`role=safety` and `role=planner`).

## Input
Raw form submission: `child_alias`, `age`, `wish_prompt`, `medical_allergy_notes`, `mobility_notes`.

## Output
Validated `WishProfile` JSON (`wish_id`, `child_alias`, `age`, `wish_prompt`, `medical_allergy_notes`, `mobility_notes`, `constraint_tags`).

## Rules
- Extract explicit constraint tags: `immunocompromised`, `low_crowd`, `fatigue_90m`, `stroller_needed`, `step_free`, `quiet_space_required`.
- Flag missing care/mobility fields without inventing clinical facts.
- Never include real names, addresses, phone numbers, or other PII; use aliases only.
