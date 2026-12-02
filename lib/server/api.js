const crypto = require("node:crypto");
const path = require("node:path");
const {
  readCollection,
  writeCollection,
  uniqueId,
} = require("./content");
const {
  createAdminSession,
  hasAdminSession,
  deleteAdminSession,
} = require("./admin-sessions");
const {
  SupabaseConfigurationError,
  getAdminSupabaseClient,
} = require("./supabase");

const COLLECTIONS = ["news", "events", "members", "gallery"];
const STORAGE_BUCKET = "lawwing-public";
const MAX_UPLOAD = 8 * 1024 * 1024;
const MAX_JSON = 1024 * 1024;
const SESSION_TTL = 12 * 60 * 60 * 1000;
const IMAGE_TYPES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
  ["image/gif", ".gif"],
]);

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

function bearerToken(request) {
  const match = /^Bearer (.+)$/.exec(request.headers.get("authorization") || "");
  return match && match[1].length <= 256 ? match[1] : null;
}

async function isAuthed(request) {
  const token = bearerToken(request);
  return token ? hasAdminSession(token) : false;
}

async function requireAuth(request) {
  if (!(await isAuthed(request))) throw new HttpError(401, "Not signed in");
}

async function uploadImage(request) {
  await requireAuth(request);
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
  const name = `uploads/${Date.now().toString(36)}-${crypto.randomBytes(6).toString("hex")}-${base}${extension}`;
  const { data, error } = await getAdminSupabaseClient()
    .storage.from(STORAGE_BUCKET)
    .upload(name, buffer, {
      contentType: type,
      cacheControl: "31536000",
      upsert: false,
    });
  if (error) throw new Error(`Could not upload image to Supabase: ${error.message}`);

  const { data: publicUrl } = getAdminSupabaseClient()
    .storage.from(STORAGE_BUCKET)
    .getPublicUrl(data.path);
  if (!publicUrl?.publicUrl) {
    throw new Error("Supabase did not return a public image URL");
  }
  return json({ url: publicUrl.publicUrl }, 201);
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

  await requireAuth(request);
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
  await requireAuth(request);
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
    const token = crypto.randomBytes(32).toString("hex");
    await createAdminSession(token, Date.now() + SESSION_TTL);
    return json({ token });
  }

  if (resource === "logout" && request.method === "POST") {
    const token = bearerToken(request);
    if (token) await deleteAdminSession(token);
    return json({ ok: true });
  }

  if (resource === "session" && request.method === "GET") {
    return json({ authed: await isAuthed(request) });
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
    if (error instanceof SupabaseConfigurationError) {
      return json({ error: error.message }, 503);
    }
    console.error("API request failed:", error);
    return json({ error: "Server error" }, 500);
  }
}

module.exports = { handleApiRequest };
