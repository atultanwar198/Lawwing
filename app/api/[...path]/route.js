const { handleApiRequest } = require("../../../lib/server/api");

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request, context) {
  const { path = [] } = await context.params;
  return handleApiRequest(request, path);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
