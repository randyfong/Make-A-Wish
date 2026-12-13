# outreach-drafter

**Role:** `outreach`
**Channel:** `#story-and-drafts`

## Purpose
Generate two `UNSENT` alias-only outreach drafts (`family_caregiver` and `venue_vendor`) gated behind explicit human approval.

## Standard Worker Loop
1. Poll ready tasks: `npx @vercel/board tasks --ready #story-and-drafts --label role=outreach`
2. Claim atomically: `npx @vercel/board tasks claim <task_id>`
3. Generate two `OutreachDraft` objects (`family_caregiver` and `venue_vendor`).
4. Post structured artifact + Markdown summary to `#grownup-gate`: `npx @vercel/board post #grownup-gate --thread <thread_id> --json '<payload>'`
5. Mark complete: `npx @vercel/board tasks complete <task_id>`

## Input
`WishProfile` + `SafetyReview` + `FulfillmentBudget`

## Output
Two `OutreachDraft` objects posted to `#grownup-gate`:
1. `family_caregiver`: Alias-only preview (`Dear caregiver of [Child Alias]`) summarizing the proposed steps and confirming medical/mobility notes stay private until coordinator approval.
2. `venue_vendor`: Redacted inquiry (`Draft (DO NOT SEND)`) requesting private access/accessibility windows without revealing child identity or family contact info.

## Rules
- Every draft must carry `status: "UNSENT"` and `approved: false` (`requires_human_approval: true`).
- Never send emails or trigger external webhooks.
- Never include real names, addresses, phone numbers, or other PII.
