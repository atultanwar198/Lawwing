const { createClient } = require("@supabase/supabase-js");

class SupabaseConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "SupabaseConfigurationError";
  }
}

let publicClient;
let adminClient;

function getProjectUrl() {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!value) {
    throw new SupabaseConfigurationError(
      "NEXT_PUBLIC_SUPABASE_URL is not configured",
    );
  }

  let url;
  try {
    url = new URL(value);
  } catch {
    throw new SupabaseConfigurationError(
      "NEXT_PUBLIC_SUPABASE_URL must be a valid URL",
    );
  }
  if (url.protocol !== "https:" && url.hostname !== "localhost") {
    throw new SupabaseConfigurationError(
      "NEXT_PUBLIC_SUPABASE_URL must use HTTPS",
    );
  }
  return value.replace(/\/+$/, "");
}

function getPublicSupabaseClient() {
  if (publicClient) return publicClient;

  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key) {
    throw new SupabaseConfigurationError(
      "Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the server environment",
    );
  }

  publicClient = createClient(getProjectUrl(), key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return publicClient;
}

function getAdminSupabaseClient() {
  if (adminClient) return adminClient;

  const key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    throw new SupabaseConfigurationError(
      "Set the server-only SUPABASE_SECRET_KEY in the server environment",
    );
  }

  adminClient = createClient(getProjectUrl(), key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return adminClient;
}

module.exports = {
  SupabaseConfigurationError,
  getPublicSupabaseClient,
  getAdminSupabaseClient,
};
