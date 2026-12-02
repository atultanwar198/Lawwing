const { createHash } = require("node:crypto");
const { getAdminSupabaseClient } = require("./supabase");

const SESSION_TABLE = "admin_sessions";

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

async function createAdminSession(token, expiresAt) {
  const { error } = await getAdminSupabaseClient()
    .from(SESSION_TABLE)
    .insert({
      token_hash: hashToken(token),
      expires_at: new Date(expiresAt).toISOString(),
    });

  if (error) throw new Error(`Could not create admin session: ${error.message}`);
}

async function hasAdminSession(token) {
  const { data, error } = await getAdminSupabaseClient()
    .from(SESSION_TABLE)
    .select("token_hash")
    .eq("token_hash", hashToken(token))
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (error) throw new Error(`Could not validate admin session: ${error.message}`);
  return Boolean(data);
}

async function deleteAdminSession(token) {
  const { error } = await getAdminSupabaseClient()
    .from(SESSION_TABLE)
    .delete()
    .eq("token_hash", hashToken(token));

  if (error) throw new Error(`Could not revoke admin session: ${error.message}`);
}

module.exports = {
  createAdminSession,
  hasAdminSession,
  deleteAdminSession,
};
