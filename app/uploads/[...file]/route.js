import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CONTENT_TYPES = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function GET(_request, context) {
  const { file = [] } = await context.params;
  if (
    file.length !== 1 ||
    !/^[\w.-]+$/.test(file[0]) ||
    file[0].includes("..")
  ) {
    return new Response("Not found", { status: 404 });
  }

  const uploads = path.join(process.cwd(), "data", "uploads");
  const filename = path.join(uploads, file[0]);
  try {
    const content = await readFile(filename);
    const type = CONTENT_TYPES[path.extname(filename).toLowerCase()];
    if (!type) return new Response("Not found", { status: 404 });
    return new Response(content, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    if (error.code === "ENOENT")
      return new Response("Not found", { status: 404 });
    throw error;
  }
}
