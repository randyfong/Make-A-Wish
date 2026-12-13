import { FulfillmentPlanSchema } from "@/types/wish";
import { exportPlanToMarkdown, isPlanApproved } from "@/lib/gatekeeper";
import { saveWishThread } from "@/lib/agents/store";

export async function POST(
  request: Request,
  context: { params: Promise<{ threadId: string }> }
): Promise<Response> {
  try {
    const { threadId } = await context.params;
    const body: unknown = await request.json();
    const parsed = FulfillmentPlanSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          error: "Invalid FulfillmentPlan payload",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const plan = parsed.data;
    if (!isPlanApproved(plan)) {
      return Response.json(
        {
          threadId,
          overall_status: "PENDING",
          error:
            "All safety flags, vendor steps, and outreach drafts must be approved before export.",
        },
        { status: 403 }
      );
    }

    const approvedPlan = {
      ...plan,
      overall_status: "APPROVED" as const,
    };

    const markdown = exportPlanToMarkdown(approvedPlan);

    saveWishThread({
      threadId,
      status: "status=approved",
      plan: approvedPlan,
      updatedAt: new Date().toISOString(),
    });

    return Response.json({
      threadId,
      overall_status: "APPROVED",
      markdown,
    });
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
