const fs = require("node:fs/promises");
const path = require("node:path");
const { loadEnvConfig } = require("@next/env");
const { createClient } = require("@supabase/supabase-js");

loadEnvConfig(process.cwd());

const COLLECTIONS = ["site", "events", "news", "members", "gallery"];
const BUCKET = "lawwing-public";
const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const MIME_TYPES = new Map([
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".png", "image/png"],
  [".webp", "image/webp"],
  [".gif", "image/gif"],
]);
const overwrite = process.argv.includes("--overwrite");
const migratedImages = new Map();

function requiredEnv(name, value) {
  if (!value) {
    throw new Error(`Missing ${name}. Configure it in .env.local before migrating.`);
  }
  return value;
}

function safeLocalFilename(encodedName) {
  let filename;
  try {
    filename = decodeURIComponent(encodedName);
  } catch {
    throw new Error("A local upload reference contains an invalid filename.");
  }
  if (
    !filename ||
    filename !== path.basename(filename) ||
    filename.includes("..") ||
    filename.includes("\\")
  ) {
    throw new Error("A local upload reference contains an unsafe filename.");
  }
  return filename;
}

async function uploadLocalImage(encodedName, supabase) {
  const filename = safeLocalFilename(encodedName);
  if (migratedImages.has(filename)) return migratedImages.get(filename);

  const localPath = path.join(UPLOADS_DIR, filename);
  const extension = path.extname(filename).toLowerCase();
  const contentType = MIME_TYPES.get(extension);
  if (!contentType) {
    throw new Error(`Unsupported image format in local upload "${filename}".`);
  }

  const buffer = await fs.readFile(localPath);
  const storagePath = `uploads/${filename}`;
  const { data, error } = await supabase.storage.from(BUCKET).upload(
    storagePath,
    buffer,
    { contentType, cacheControl: "31536000", upsert: true },
  );
  if (error) {
    throw new Error(`Could not upload a local image to Supabase Storage: ${error.message}`);
  }

  const { data: publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(
    data.path || storagePath,
  );
  if (!publicUrl?.publicUrl) {
    throw new Error("Supabase did not return a public URL for a migrated image.");
  }
  migratedImages.set(filename, publicUrl.publicUrl);
  return publicUrl.publicUrl;
}

async function replaceLocalImages(value, supabase) {
  if (typeof value === "string" && value.startsWith("/uploads/")) {
    return uploadLocalImage(value.slice("/uploads/".length), supabase);
  }
  if (Array.isArray(value)) {
    return Promise.all(value.map((item) => replaceLocalImages(item, supabase)));
  }
  if (value && typeof value === "object") {
    const entries = await Promise.all(
      Object.entries(value).map(async ([key, item]) => [
        key,
        await replaceLocalImages(item, supabase),
      ]),
    );
    return Object.fromEntries(entries);
  }
  return value;
}

async function migrate() {
  const url = requiredEnv(
    "NEXT_PUBLIC_SUPABASE_URL",
    process.env.NEXT_PUBLIC_SUPABASE_URL,
  );
  const key = requiredEnv(
    "SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY)",
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
  const supabase = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  for (const name of COLLECTIONS) {
    const { data: existing, error: lookupError } = await supabase
      .from("content_collections")
      .select("name")
      .eq("name", name)
      .maybeSingle();
    if (lookupError) {
      throw new Error(
        `Could not access content_collections. Run supabase/schema.sql first: ${lookupError.message}`,
      );
    }
    if (existing && !overwrite) {
      console.log(`Skipped ${name}; it already exists (use --overwrite to replace it).`);
      continue;
    }

    const file = path.join(DATA_DIR, `${name}.json`);
    const content = JSON.parse(await fs.readFile(file, "utf8"));
    const migratedContent = await replaceLocalImages(content, supabase);
    const { error } = await supabase.from("content_collections").upsert(
      { name, data: migratedContent, updated_at: new Date().toISOString() },
      { onConflict: "name" },
    );
    if (error) {
      throw new Error(`Could not migrate ${name} to Supabase: ${error.message}`);
    }

    const count = Array.isArray(content) ? content.length : 1;
    console.log(`Migrated ${name} (${count} record${count === 1 ? "" : "s"}).`);
  }

  console.log(`Migration complete. Uploaded or reused ${migratedImages.size} image(s).`);
}

migrate().catch((error) => {
  console.error(error.message || "Supabase migration failed.");
  process.exitCode = 1;
});
