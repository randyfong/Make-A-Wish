import { z } from "zod";
import { FulfillmentPlanSchema } from "@/types/wish";
import { isPlanApproved } from "@/lib/gatekeeper";
import { saveWishThread } from "@/lib/agents/store";

const ApprovalActionSchema = z.object({
  type: z.enum(["safety_flag", "step", "draft"]),
  targetId: z.union([z.string(), z.number()]),
  approved: z.boolean(),
});

const ApprovalRequestSchema = z.object({
  plan: FulfillmentPlanSchema,
  action: ApprovalActionSchema,
});

export async function POST(
  request: Request,
  context: { params: Promise<{ threadId: string }> }
): Promise<Response> {
  try {
    const { threadId } = await context.params;
    const body: unknown = await request.json();
    const parsed = ApprovalRequestSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          error: "Invalid approval payload",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { plan, action } = parsed.data;
    const allApproved = isPlanApproved(plan);
    const updatedPlan = {
      ...plan,
      overall_status: allApproved ? ("APPROVED" as const) : ("PENDING" as const),
    };
    const boardStatus = allApproved
      ? ("status=approved" as const)
      : ("status=awaiting-approval" as const);

    saveWishThread({
      threadId,
      status: boardStatus,
      plan: updatedPlan,
      updatedAt: new Date().toISOString(),
    });

    const targetLabel =
      action.type === "safety_flag"
        ? `Safety flag (${action.targetId})`
        : action.type === "step"
          ? `Checklist step #${action.targetId}`
          : `Outreach draft (${action.targetId})`;

    const agentEvent = {
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      channel: "#grownup-gate",
      role: "gatekeeper-exporter",
      action: `${targetLabel} ${action.approved ? "approved" : "reverted to pending"}; board status -> ${boardStatus}`,
      status: allApproved ? ("approved" as const) : ("awaiting_approval" as const),
      timestamp: new Date().toISOString(),
    };

    return Response.json({
      threadId,
      status: boardStatus,
      plan: updatedPlan,
      agentEvent,
    });
  } catch {
    return Response.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
