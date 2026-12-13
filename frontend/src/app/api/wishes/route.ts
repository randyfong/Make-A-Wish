import { z } from "zod";
import { runWishAgentPipeline } from "@/lib/agents/pipeline";
import { saveWishThread } from "@/lib/agents/store";

const RawWishRequestSchema = z.object({
  child_alias: z.string().min(1),
  age: z.number().int().min(1).max(18),
  wish_prompt: z.string().min(5),
  medical_allergy_notes: z.string().optional().default(""),
  mobility_notes: z.string().optional().default(""),
});

export async function POST(request: Request): Promise<Response> {
  try {
    const body: unknown = await request.json();
    const parsed = RawWishRequestSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        { error: "Invalid wish input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const threadId = `thr_${crypto.randomUUID()}`;
    const plan = runWishAgentPipeline(parsed.data);

    saveWishThread({
      threadId,
      status: "status=awaiting-approval",
      plan,
      updatedAt: new Date().toISOString(),
    });

    return Response.json(
      {
        threadId,
        status: "status=awaiting-approval",
        plan,
      },
      { status: 201 }
    );
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
