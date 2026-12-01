const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const {
  UPLOADS_DIR,
  readCollection,
  writeCollection,
  uniqueId,
} = require("./content");

const COLLECTIONS = ["news", "events", "members", "gallery"];
const MAX_UPLOAD = 8 * 1024 * 1024;
const MAX_JSON = 1024 * 1024;
const SESSION_TTL = 12 * 60 * 60 * 1000;
const IMAGE_TYPES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
]);
const sessions = new Map();

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(data, status = 200) {
  return Response.json(data, { status });
}

async function readBody(request, limit) {
  const reader = request.body?.getReader();
  if (!reader) return Buffer.alloc(0);

  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw new HttpError(413, "Payload too large");
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks);
}

async function readJson(request) {
  const body = await readBody(request, MAX_JSON);
  try {
    return JSON.parse(body.toString("utf8") || "{}");
  } catch {
    throw new HttpError(400, "Invalid JSON");
  }
}

function safeEqual(left, right) {
  const a = crypto.createHash("sha256").update(String(left)).digest();
  const b = crypto.createHash("sha256").update(String(right)).digest();
  return crypto.timingSafeEqual(a, b);
}

function isAuthed(request) {
  const match = /^Bearer (.+)$/.exec(request.headers.get("authorization") || "");
  if (!match) return false;
  const expiresAt = sessions.get(match[1]);
  if (!expiresAt || expiresAt < Date.now()) {
    sessions.delete(match[1]);
    return false;
  }
  return true;
}

function requireAuth(request) {
  if (!isAuthed(request)) throw new HttpError(401, "Not signed in");
}

async function uploadImage(request) {
  requireAuth(request);
  const type = (request.headers.get("content-type") || "")
    .split(";")[0]
    .trim();
  const extension = IMAGE_TYPES.get(type);
  if (!extension) {
    throw new HttpError(415, "Only JPG, PNG, WebP or GIF images");
  }

  const buffer = await readBody(request, MAX_UPLOAD);
  let filename = request.headers.get("x-filename") || "image";
  try {
    filename = decodeURIComponent(filename);
  } catch {
    throw new HttpError(400, "Invalid filename");
  }
  const base = path
    .parse(filename)
    .name.toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60) || "image";
  const name = `${Date.now().toString(36)}-${base}${extension}`;
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, name), buffer);
  return json({ url: `/uploads/${name}` }, 201);
}

async function handleCollection(request, resource, id) {
  const method = request.method;
  const list = await readCollection(resource);
  if (!Array.isArray(list)) throw new Error(`Invalid ${resource} data`);

  if (method === "GET") {
    if (!id) return json(list);
    const item = list.find((entry) => entry.id === id);
    return item ? json(item) : json({ error: "Not found" }, 404);
  }

  requireAuth(request);
  if (method === "POST" && !id) {
    const body = await readJson(request);
    const item = {
      ...body,
      id: uniqueId(list, body.title || body.name || body.caption || resource),
      createdAt: new Date().toISOString(),
    };
    list.unshift(item);
    await writeCollection(resource, list);
    return json(item, 201);
  }

  const index = list.findIndex((entry) => entry.id === id);
  if (index < 0) return json({ error: "Not found" }, 404);
  if (method === "PUT") {
    const body = await readJson(request);
    list[index] = {
      ...list[index],
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    };
    await writeCollection(resource, list);
    return json(list[index]);
  }
  if (method === "DELETE") {
    const [removed] = list.splice(index, 1);
    await writeCollection(resource, list);
    return json(removed);
  }
  return json({ error: "Unknown endpoint" }, 404);
}

async function handleSite(request) {
  if (request.method === "GET") return json(await readCollection("site"));
  if (request.method !== "PUT") return json({ error: "Unknown endpoint" }, 404);
  requireAuth(request);
  const body = await readJson(request);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Site data must be an object");
  }
  await writeCollection("site", body);
  return json(body);
}

async function dispatch(request, segments) {
  const [resource, id] = segments;
  if (!resource) return json({ error: "Unknown endpoint" }, 404);

  if (resource === "login" && request.method === "POST") {
    const password = process.env.ADMIN_PASSWORD;
    if (!password) {
      throw new HttpError(503, "Admin password is not configured");
    }
    const body = await readJson(request);
    if (!safeEqual(body.password || "", password)) {
      return json({ error: "Wrong password" }, 401);
    }
    const token = crypto.randomBytes(24).toString("hex");
    sessions.set(token, Date.now() + SESSION_TTL);
    return json({ token });
  }

  if (resource === "logout" && request.method === "POST") {
    const match = /^Bearer (.+)$/.exec(
      request.headers.get("authorization") || "",
    );
    if (match) sessions.delete(match[1]);
    return json({ ok: true });
  }

  if (resource === "session" && request.method === "GET") {
    return json({ authed: isAuthed(request) });
  }

  if (resource === "upload" && request.method === "POST") {
    return uploadImage(request);
  }

  if (resource === "site") return handleSite(request);
  if (COLLECTIONS.includes(resource)) {
    return handleCollection(request, resource, id);
  }
  return json({ error: "Unknown endpoint" }, 404);
}

async function handleApiRequest(request, segments) {
  try {
    return await dispatch(request, segments);
  } catch (error) {
    if (error instanceof HttpError) {
      return json({ error: error.message }, error.status);
    }
    console.error("API request failed:", error);
    return json({ error: "Server error" }, 500);
  }
}

module.exports = { handleApiRequest };
