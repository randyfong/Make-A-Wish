import { getWishThread } from "@/lib/agents/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ threadId: string }> }
): Promise<Response> {
  const { threadId } = await context.params;
  const record = getWishThread(threadId);

  if (!record) {
    return Response.json(
      {
        threadId,
        status: "status=intake",
        plan: null,
      },
      { status: 404 }
    );
  }

  return Response.json({
    threadId: record.threadId,
    status: record.status,
    plan: record.plan,
  });
}
