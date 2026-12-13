# story-illustrator

**Role:** `story`
**Channel:** `#story-and-drafts`

## Purpose
Create a warm, jargon-free child-facing wish narrative and keepsake illustration prompt.

## Standard Worker Loop (Vercel Board MCP)
1. **Poll:** Call `list_board_tasks` (filter by channel `#story-and-drafts`, `role=story`, status `ready`).
2. **Claim:** Call `claim_board_task` on the selected `task_id`.
3. **Read Context & Generate:** Call `get_board_thread` and generate `ChildKeepsake` JSON (`headline`, `wish_letter`, `scene_caption`, `illustration_prompt`).
4. **Post Artifact:** Call `reply_to_board_thread` in `#story-and-drafts` with the `ChildKeepsake` JSON + Markdown summary.
5. **Complete:** Call `update_board_task_claim` to mark the task completed.

## Input
`WishProfile` + reconciled itinerary steps.

## Output
`ChildKeepsake` JSON (`headline`, `wish_letter`, `scene_caption`, `illustration_prompt`).

## Rules
- Maintain warm, magical, age-appropriate storytelling.
- Strictly exclude medical terminology, costs, vendor roles, or logistics warnings from child-facing text.
- Use child alias only; never include PII.
