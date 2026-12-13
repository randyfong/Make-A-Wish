# Implementation Plan: Make-A-Wish Factory Agent via Vercel Board MCP

## Goal Description
Build and wire the **Make-A-Wish** multi-agent fulfillment pipeline using **Factory AI Droids** (`.factory/droids/*.md`) coordinated over **Vercel Board** via the `vercel-plugin_vercel` MCP server. The system normalizes a child's wish into a `WishProfile`, runs parallel safety and experience-planning workers, generates child-safe keepsake storytelling and `UNSENT` grown-up outreach drafts, and enforces a hard human-in-the-loop gate before exporting the final Markdown packet.

## User Review Required
> [!IMPORTANT]
> **Vercel Board Provisioning:** A new Vercel Board and its four channels (`#wish-intake`, `#plan-and-safety`, `#story-and-drafts`, `#grownup-gate`) will be created on Vercel during setup.

> [!NOTE]
> **Runtime Secrets & PII:** Per `AGENTS.md`, no API keys or real PII will be stored in code, prompts, or Vercel Board threads. All test runs will use sample aliases (`Maya Starlight`, `Leo Comet`, `Aisha Snowflake`, `Pippin Bull`) and `op run` for any runtime credentials.

---

## Proposed Changes

### 0. Vercel Board Provisioning
- Create a new Vercel Board for Make-A-Wish on Vercel and provision the four channels: `#wish-intake`, `#plan-and-safety`, `#story-and-drafts`, and `#grownup-gate`.
- Store the resulting Board ID in environment configuration (`VERCEL_BOARD_ID`, injected at runtime).

### 1. Factory Droid Definitions (`.factory/droids/`)
Update the existing 6 droid markdown files so each worker explicitly uses the `vercel-plugin_vercel` MCP tools for its `claim -> validate -> post -> complete` loop instead of relying solely on `npx @vercel/board` CLI commands.

#### [MODIFY] `intake-structurer.md`, `care-safety-reviewer.md`, `experience-planner.md`, `story-illustrator.md`, `outreach-drafter.md`, `gatekeeper-exporter.md`
- Map each step of the Standard Worker Loop to MCP tools:
  1. **Poll:** `list_board_tasks` (filter by channel & `role=<role>`, status `ready`)
  2. **Claim:** `claim_board_task`
  3. **Read Context:** `get_board_thread`
  4. **Post Artifact:** `reply_to_board_thread` (with validated JSON + Markdown summary)
  5. **Complete & Spawn:** `update_board_task_claim` (mark completed) + `create_board_task` for downstream roles

---

### 2. Deterministic Pricing & Gatekeeper Logic (`src/lib/`)
Keep all math and human-in-the-loop enforcement in deterministic TypeScript, separate from LLM/droid prompts.

#### [NEW] `src/lib/budget.ts`
- Implement `reconcileBudget(steps: VendorStepQuote[]): { steps: VendorStepQuote[]; total_estimated_usd: number }`:
  - Recomputes each `line_item.subtotal_usd = quantity * unit_price_usd`.
  - Recomputes `step_total_usd` as the exact sum of `line_items`.
  - Recomputes `total_estimated_usd` as the exact sum of `step_total_usd`.

#### [NEW] `src/lib/gatekeeper.ts`
- Implement `isPlanApproved(plan: FulfillmentPlan): boolean`:
  - Returns `true` only if every `safety_flags[i].acknowledged === true`, every `steps[i].approval_status === "APPROVED"`, and every `outreach_drafts[i].approved === true`.
- Implement `exportPlanToMarkdown(plan: FulfillmentPlan): string`:
  - Throws an error if `!isPlanApproved(plan)`.
  - Formats the approved `FulfillmentPlan` into the final `wish-plan-<alias>-<timestamp>.md` packet.

---

### 3. Agent Coordinator & Vercel API Routes (`agent/` & `src/app/api/`)
Create the coordinator library and Vercel serverless endpoints that initiate a wish thread, monitor board progress via MCP, and handle human-in-the-loop approvals.

#### [NEW] `agent/coordinator.ts`
- `submitWish(rawInput)`:
  - Calls `start_board_thread` in `#wish-intake` with label `status=intake`.
  - Calls `create_board_task` with `role=intake` so `intake-structurer` claims it.
- `getWishStatus(threadId)`:
  - Uses `get_board_thread` to read the latest state (`status=intake` → `status=planning` → `status=drafting` → `status=awaiting-approval` → `status=approved`) and validates payloads against `FulfillmentPlanSchema` in `src/types/wish.ts`.

#### [NEW] `src/app/api/wishes/route.ts` & `src/app/api/wishes/[threadId]/route.ts`
- `POST /api/wishes`: Validates raw wish input, invokes `submitWish()`, and returns the `threadId`.
- `GET /api/wishes/[threadId]`: Returns the current `FulfillmentPlan` state from `#grownup-gate` / intermediate channels.
- `POST /api/wishes/[threadId]/approve`: Records human-in-the-loop approvals and unlocks `exportPlanToMarkdown()`.

---

## Verification Plan

### Automated Tests
1. **TypeScript Compilation:**
   ```bash
   npx tsc --noEmit
   ```
2. **Unit Tests (`reconcileBudget` & `gatekeeper`):**
   - Verify `reconcileBudget()` overrides any mismatched LLM-provided totals with exact deterministic sums.
   - Verify `exportPlanToMarkdown()` throws when any safety flag, step, or outreach draft is unapproved, and succeeds when all are approved.

### Manual Verification
1. **MCP Board Connectivity:** Run `list_boards` and `list_board_channels` via `vercel-plugin_vercel` MCP to confirm `#wish-intake`, `#plan-and-safety`, `#story-and-drafts`, and `#grownup-gate` are reachable.
2. **End-to-End Dry Run:** Submit a sample wish for `Maya Starlight` (age 7, `immunocompromised`, `fatigue_90m`) and verify each droid claims its task, posts schema-valid JSON, and leaves `outreach_drafts` as `status: "UNSENT"` until manual approval.
