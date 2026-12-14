# AGENTS.md — Make a Wish

> **Project Tagline:** Wish copilot for little stars — grown-ups still hold the keys.
> **Build Stack:** Factory AI (Droids + `/missions`), Vercel Board (`vercel-plugin_vercel` MCP + `@vercel/board`), Vercel Serverless API Routes (`src/app/api/wishes/...`), TypeScript/Zod, React + Tailwind CSS, 1Password runtime secret injection, Git version control.

---

## 1. Mission & Core Product Architecture

**Make a Wish** turns a child’s raw wish, medical/allergy notes, and mobility details into:
1. **For the Child (Left Rail):** A warm, jargon-free wish narrative and keepsake illustration prompt/card.
2. **Grown-Up Helper (Right Rail):** Extracted clinical/accessibility constraints, mandatory safety flags, an itemized multi-vendor checklist with deterministic pricing, and **UNSENT** alias-only outreach drafts gated behind explicit human approval before Markdown export.

### Non-Negotiable Guardrails
1. **Zero Secret Leakage:** Do not hardcode API keys in code, prompts, commits, or Vercel Board threads. Inject credentials exclusively at runtime via 1Password (`op run`).
2. **Zero PII in Git or Shared Threads:** Do not post or commit real names, addresses, phone numbers, or contact records to Git, Vercel Board, or external vendor drafts. Use sample/alias identifiers only (`Maya Starlight`, `Leo Comet`, `Aisha Snowflake`, `Pippin Bull`).
3. **Hard Human-in-the-Loop Gate:** No agent may send emails, trigger external webhooks, or unlock the final Markdown export until every `SAFETY FLAG` and `PENDING_APPROVAL` checklist item is explicitly approved by a human operator.
4. **Deterministic Math Only:** LLMs generate individual `line_items` in JSON; application code computes all `step_total_usd` and `total_estimated_usd` sums.
5. **Strict Typing & Modularity:** Explicit TypeScript interfaces/Zod schemas (no `any`) or Pydantic v2 models across all agent payloads and UI components, keeping UI rendering cleanly separated from pricing and gate logic.
6. **Code-Only Git Updates & Separate Transaction Stream:** Factory droids and agents must only update Git with code changes (source code, configuration, tests, and `.factory/droids/` definitions). Stream all runtime transaction changes, wish state transitions, and board/agent event logs to a separate, gitignored file (e.g., `.factory/logs/transactions.jsonl`) rather than committing them to Git.

---

## 2. Vercel Board Topology & Communication Protocol

All inter-agent coordination runs through a dedicated **Vercel Board** provisioned on Vercel (`VERCEL_BOARD_ID`, injected at runtime) via the `vercel-plugin_vercel` MCP server.
**Rule:** One wish request = one canonical thread tracked across four channels via structured JSON artifacts and status labels (`status=intake`, `status=planning`, `status=drafting`, `status=awaiting-approval`, `status=approved`).

### Channels
* `#wish-intake`: Raw form/preset submissions and normalized `WishProfile` artifacts.
* `#plan-and-safety`: Parallel worker channel for `SafetyFlags` and `FulfillmentBudget` / `VendorStepQuote` tasks.
* `#story-and-drafts`: Child keepsake narrative/art prompt and `UNSENT` caregiver/vendor drafts.
* `#grownup-gate`: Final consolidated state rendered by the UI; blocks export until all human approvals are recorded.

### Standard Worker Loop (`claim -> validate -> post -> complete`)
Every Factory Droid worker must follow this exact lifecycle using the `vercel-plugin_vercel` MCP tools:
1. Poll ready tasks in its assigned channel/label:
   `list_board_tasks` (filter by channel & `role=<role>`, status `ready`)
2. Claim the task atomically before doing work:
   `claim_board_task`
3. Read thread context (`get_board_thread`) and validate input/output payloads against the schemas in **Section 4**.
4. Post the structured artifact + human-readable Markdown summary to the parent thread:
   `reply_to_board_thread`
5. Mark the task complete (`update_board_task_claim`) and spawn downstream tasks (`create_board_task`) if required.

### Monitoring & Displaying Board Responses (MCP & UI)
Agents and coordinators can monitor live activity and surface responses from Vercel Board using the `vercel-plugin_vercel` MCP tools:
* **Subscribe / Wait for Updates:** Call `wait_for_board_changes` to block until new replies, task claims, or status label transitions occur on a thread or channel.
* **Inspect Threads & Responses:** Use `list_board_threads` (filtered by channel) and `get_board_thread` to retrieve structured JSON artifacts and Markdown summaries posted by workers.
* **Track Task Progress:** Use `list_board_tasks` to monitor `ready`, `claimed`, and `completed` tasks across `#wish-intake`, `#plan-and-safety`, `#story-and-drafts`, and `#grownup-gate`.
* **Display in UI:** Parse the latest validated JSON payload from `#grownup-gate` (and intermediate channel updates) to render live status badges (`status=intake` -> `status=approved`), worker responses, safety flags, and itemized quotes in the Grown-Up Helper rail.

---

## 3. Factory AI Droid Roster

Configure each agent as a specialized Factory Droid (`.factory/droids/<name>.md`):

### 3.1 `intake-structurer`
* **Claims:** `#wish-intake` (`role=intake`)
* **Input:** Raw form submission (`child_alias`, `age`, `wish_prompt`, `medical_allergy_notes`, `mobility_notes`).
* **Output:** Validated `WishProfile` JSON + spawns two parallel tasks in `#plan-and-safety` (`role=safety` and `role=planner`).
* **Rules:** Extract explicit constraint tags (`immunocompromised`, `low_crowd`, `fatigue_90m`, `stroller_needed`, `step_free`). Flag missing care/mobility fields without inventing clinical facts.

### 3.2 `care-safety-reviewer`
* **Claims:** `#plan-and-safety` (`role=safety`)
* **Input:** `WishProfile`
* **Output:** `SafetyReview` JSON containing `extracted_constraints`, `safety_flags`, `pause_protocol`, and required sign-offs (e.g., *Review medical clearance*, *Coordinator must approve full travel, hygiene, and rest-space plan*).
* **Rules:** Do not provide medical diagnosis or clinical advice. Enforce mandatory pause/rest windows whenever fatigue or treatment notes appear.

### 3.3 `experience-planner`
* **Claims:** `#plan-and-safety` (`role=planner`)
* **Input:** `WishProfile` (+ reconciles against `SafetyReview` once posted)
* **Output:** `FulfillmentBudget` JSON with 3 concrete experiential steps, named coordinator/vendor roles, duration/rest buffers, and itemized `line_items`.
* **Pricing Rubric (Mandatory):**
  * **Labor (`labor`):** ~$85–$175/hr (2-hour minimum including prep/teardown).
  * **Venue / Equipment (`venue_buyout`):** Standard slot ~$150–$300; multiply by **2.5×** (~$600–$900) for private off-hours buyout whenever `immunocompromised` or `low_crowd` is active.
  * **Accessibility & Hygiene (`accessibility_hygiene`):** Flat ~$75–$150 sanitization/private-entry fee for immunocompromised care; ~$100–$150 dedicated quiet rest-room hold for fatigue limits; ~$0–$50 verified step-free/stroller staging.
  * **Keepsakes (`keepsake`):** ~$40–$180 per step (custom mission suit patches, star charts, keepsake packs).
  * **Math Verification:** Run `reconcileBudget()` in code so `sum(line_items) === step_total_usd` and `sum(steps) === total_estimated_usd`.

### 3.4 `story-illustrator`
* **Claims:** `#story-and-drafts` (`role=story`)
* **Input:** `WishProfile` + reconciled itinerary steps
* **Output:** `ChildKeepsake` JSON (`headline`, `wish_letter`, `scene_caption`, `illustration_prompt`).
* **Rules:** Maintain warm, magical, age-appropriate storytelling. Strictly exclude medical terminology, costs, vendor roles, or logistics warnings from child-facing text.

### 3.5 `outreach-drafter`
* **Claims:** `#story-and-drafts` (`role=outreach`)
* **Input:** `WishProfile` + `SafetyReview` + `FulfillmentBudget`
* **Output:** Two `OutreachDraft` objects posted to `#grownup-gate`:
  1. `family_caregiver`: Alias-only preview (`Dear caregiver of [Child Alias]`) summarizing the proposed steps and confirming medical/mobility notes stay private until coordinator approval.
  2. `venue_vendor`: Redacted inquiry (`Draft (DO NOT SEND)`) requesting private access/accessibility windows without revealing child identity or family contact info.
* **Rules:** Every draft must carry `status: "UNSENT"` and `requires_human_approval: true`.

### 3.6 `gatekeeper-exporter`
* **Claims:** `#grownup-gate` (`role=gatekeeper`)
* **Input:** Consolidated thread artifacts + UI approval state toggles
* **Output:** Final exportable Markdown packet (`wish-plan-<alias>-<timestamp>.md`) and clipboard payload.
* **Rules:** Keep export button and send actions locked (`state: "PENDING"`) until all `safety_flags` and checklist items are toggled to `APPROVED`.

---

## 4. Shared Data Contracts (`src/types/wish.ts`)

```typescript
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
```

---

## 5. Resource Links

### Get connected
* [Droid CLI](https://docs.factory.com/droid-cli/quickstart.md)
* [Droid + AI Gateway](https://vercel.com/docs/ai-gateway/coding-agents/droid.md)
* [FX sign-in](https://fx.sh/docs/getting-started/authentication.md)

### Factory
* [Skills](https://docs.factory.com/harness/skills.md)
* [Custom droids](https://docs.factory.com/harness/subagents.md)
* [Workstreams](https://docs.factory.com/workstreams/quickstart.md)
* [Droid SDK](https://docs.factory.com/sdk/typescript.md)
* [Droid Exec](https://docs.factory.com/droid-exec/overview.md)

### Vercel
* [Board](https://vercel.com/docs/board.md)
* [Sandbox](https://vercel.com/docs/sandbox/quickstart.md)
* [AI Gateway](https://vercel.com/docs/ai-gateway/getting-started.md)
* [eve](https://eve.dev/docs/getting-started.md)

### Agent tools
* [Vercel MCP](https://vercel.com/docs/agent-resources/vercel-mcp.md)
* [Vercel Plugin](https://vercel.com/docs/agent-resources/vercel-plugin.md)
* [Foreman + MCP](https://vercel.com/kb/guide/software-factory-vercel-mcp.md)

### Test and deploy
* [Factory QA](https://docs.factory.com/automations/automated-qa.md)
* [Droid Control](https://docs.factory.com/automations/droid-control.md)
* [Previews](https://vercel.com/docs/git/vercel-for-github.md)
* [Vercel CLI](https://vercel.com/docs/cli.md)

### Optional templates
* [Factory starters](https://docs.factory.com/automations/custom.md)
* [eve Software Factory](https://eve.dev/docs/patterns/software-factory.md)
* [Foreman setup](https://vercel.com/kb/guide/eve-software-factory.md)