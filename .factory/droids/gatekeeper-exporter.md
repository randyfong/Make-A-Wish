# gatekeeper-exporter

**Role:** `gatekeeper`
**Channel:** `#grownup-gate`

## Purpose
Consolidate thread artifacts, enforce the human-in-the-loop approval gate, and produce the final exportable Markdown packet once all approvals are recorded.

## Standard Worker Loop (Vercel Board MCP)
1. **Poll:** Call `list_board_tasks` (filter by channel `#grownup-gate`, `role=gatekeeper`, status `ready`).
2. **Claim:** Call `claim_board_task` on the selected `task_id`.
3. **Read Context & Validate:** Call `get_board_thread` and validate consolidated state against `FulfillmentPlanSchema` (`src/types/wish.ts`).
4. **Post Artifact:** Call `reply_to_board_thread` in `#grownup-gate` with the consolidated state / export packet.
5. **Complete:** Call `update_board_task_claim` to mark the task completed.

## Input
Consolidated thread artifacts + UI approval state toggles.

## Output
Final exportable Markdown packet (`wish-plan-<alias>-<timestamp>.md`) and clipboard payload.

## Rules
- Keep export button and send actions locked (`overall_status: "PENDING"`) until every `safety_flags` item (`acknowledged: true`), every `steps` item (`approval_status: "APPROVED"`), and every `outreach_drafts` item (`approved: true`) is explicitly approved by a human operator.
- Never bypass the approval gate or include PII.
