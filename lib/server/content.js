const { getPublicSupabaseClient, getAdminSupabaseClient } = require("./supabase");

async function readCollection(name) {
  const { data, error } = await getPublicSupabaseClient()
    .from("content_collections")
    .select("data")
    .eq("name", name)
    .maybeSingle();

  if (error) {
    throw new Error(`Could not read Supabase collection "${name}": ${error.message}`);
  }
  if (!data) {
    throw new Error(
      `Supabase collection "${name}" is missing. Run "npm run supabase:migrate" after setting up the schema.`,
    );
  }
  return data.data;
}

async function writeCollection(name, value) {
  const { error } = await getAdminSupabaseClient()
    .from("content_collections")
    .upsert(
      { name, data: value, updated_at: new Date().toISOString() },
      { onConflict: "name" },
    );

  if (error) {
    throw new Error(`Could not save Supabase collection "${name}": ${error.message}`);
  }
}

function slugify(value) {
  return (
    String(value || "item")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60) || "item"
  );
}

function uniqueId(list, base) {
  const root = slugify(base);
  let id = root;
  let suffix = 2;
  while (list.some((item) => item.id === id)) id = `${root}-${suffix++}`;
  return id;
}

module.exports = {
  readCollection,
  writeCollection,
  uniqueId,
};
