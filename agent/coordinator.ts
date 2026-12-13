import { z } from "zod";
import { FulfillmentPlanSchema, type FulfillmentPlan } from "../src/types/wish";

export const RawWishInputSchema = z.object({
  child_alias: z.string().min(1),
  age: z.number().int().min(1).max(18),
  wish_prompt: z.string().min(5),
  medical_allergy_notes: z.string().default(""),
  mobility_notes: z.string().default(""),
});

export type RawWishInput = z.infer<typeof RawWishInputSchema>;

export interface BoardMcpClient {
  startBoardThread(params: {
    channel: string;
    title: string;
    body: string;
    labels: string[];
  }): Promise<{ threadId: string }>;
  createBoardTask(params: {
    threadId: string;
    channel: string;
    title: string;
    labels: string[];
  }): Promise<{ taskId: string }>;
  getBoardThread(params: {
    threadId: string;
  }): Promise<{
    threadId: string;
    labels: string[];
    messages: Array<{ body: string }>;
  }>;
}

/**
 * Initiates a wish thread in `#wish-intake` with label `status=intake`
 * and spawns a `role=intake` task for `intake-structurer`.
 */
export async function submitWish(
  client: BoardMcpClient,
  rawInput: RawWishInput
): Promise<{ threadId: string; taskId: string }> {
  const validated = RawWishInputSchema.parse(rawInput);

  const { threadId } = await client.startBoardThread({
    channel: "#wish-intake",
    title: `Wish Intake: ${validated.child_alias} (Age ${validated.age})`,
    body: JSON.stringify(validated, null, 2),
    labels: ["status=intake"],
  });

  const { taskId } = await client.createBoardTask({
    threadId,
    channel: "#wish-intake",
    title: `Normalize WishProfile for ${validated.child_alias}`,
    labels: ["role=intake"],
  });

  return { threadId, taskId };
}

/**
 * Reads the latest state of a wish thread and parses any consolidated
 * FulfillmentPlan JSON artifact against FulfillmentPlanSchema.
 */
export async function getWishStatus(
  client: BoardMcpClient,
  threadId: string
): Promise<{
  threadId: string;
  labels: string[];
  plan: FulfillmentPlan | null;
}> {
  const thread = await client.getBoardThread({ threadId });

  for (let i = thread.messages.length - 1; i >= 0; i--) {
    const body = thread.messages[i].body;
    try {
      const parsedJson: unknown = JSON.parse(body);
      const result = FulfillmentPlanSchema.safeParse(parsedJson);
      if (result.success) {
        return {
          threadId: thread.threadId,
          labels: thread.labels,
          plan: result.data,
        };
      }
    } catch {
      // Non-JSON message; continue scanning earlier messages
    }
  }

  return {
    threadId: thread.threadId,
    labels: thread.labels,
    plan: null,
  };
}
