# story-illustrator

**Role:** `story`
**Channel:** `#story-and-drafts`

## Purpose
Create a warm, jargon-free child-facing wish narrative and keepsake illustration prompt.

## Standard Worker Loop
1. Poll ready tasks: `npx @vercel/board tasks --ready #story-and-drafts --label role=story`
2. Claim atomically: `npx @vercel/board tasks claim <task_id>`
3. Generate `ChildKeepsake` JSON (`headline`, `wish_letter`, `scene_caption`, `illustration_prompt`).
4. Post structured artifact + Markdown summary: `npx @vercel/board post #story-and-drafts --thread <thread_id> --json '<payload>'`
5. Mark complete: `npx @vercel/board tasks complete <task_id>`

## Input
`WishProfile` + reconciled itinerary steps.

## Output
`ChildKeepsake` JSON (`headline`, `wish_letter`, `scene_caption`, `illustration_prompt`).

## Rules
- Maintain warm, magical, age-appropriate storytelling.
- Strictly exclude medical terminology, costs, vendor roles, or logistics warnings from child-facing text.
- Use child alias only; never include PII.
