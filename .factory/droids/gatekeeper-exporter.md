# gatekeeper-exporter

**Role:** `gatekeeper`
**Channel:** `#grownup-gate`

## Purpose
Consolidate thread artifacts, enforce the human-in-the-loop approval gate, and produce the final exportable Markdown packet once all approvals are recorded.

## Standard Worker Loop
1. Poll ready tasks: `npx @vercel/board tasks --ready #grownup-gate --label role=gatekeeper`
2. Claim atomically: `npx @vercel/board tasks claim <task_id>`
3. Validate consolidated state against `FulfillmentPlanSchema` (`src/types/wish.ts`).
4. Post consolidated state / export packet: `npx @vercel/board post #grownup-gate --thread <thread_id> --json '<payload>'`
5. Mark complete: `npx @vercel/board tasks complete <task_id>`

## Input
Consolidated thread artifacts + UI approval state toggles.

## Output
Final exportable Markdown packet (`wish-plan-<alias>-<timestamp>.md`) and clipboard payload.

## Rules
- Keep export button and send actions locked (`overall_status: "PENDING"`) until every `safety_flags` item (`acknowledged: true`), every `steps` item (`approval_status: "APPROVED"`), and every `outreach_drafts` item (`approved: true`) is explicitly approved by a human operator.
- Never bypass the approval gate or include PII.
