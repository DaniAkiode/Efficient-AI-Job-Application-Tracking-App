import "server-only";
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";

function readSetting(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Add ${name} to .env.local. See README.md.`);
  }
  return value;
}

/** The project's web address and the key for logging in, which is safe to share. */
export function getAuthSettings() {
  return {
    url: readSetting("SUPABASE_URL"),
    publishableKey: readSetting("SUPABASE_PUBLISHABLE_KEY"),
  };
}

/**
 * Connects to the database. The secret key can read and change everything, so
 * every query must check which company the data belongs to.
 */
export async function getDatabase() {
  // Wait for a visitor, so the database is never needed to build the app.
  await connection();

  return createClient(
    readSetting("SUPABASE_URL"),
    readSetting("SUPABASE_SECRET_KEY"),
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}
