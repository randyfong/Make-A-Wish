export async function GET(
  _request: Request,
  context: { params: Promise<{ threadId: string }> }
): Promise<Response> {
  const { threadId } = await context.params;

  return Response.json({
    threadId,
    status: "status=intake",
    plan: null,
  });
}
