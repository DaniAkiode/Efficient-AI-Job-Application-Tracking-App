import "server-only";
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { connection } from "next/server";

/**
 * Connects to the database. The secret key can read and change everything, so
 * every query must check which company the data belongs to.
 */
export async function getDatabase() {
  // Wait for a visitor, so the database is never needed to build the app.
  await connection();

  // Stage 8: remove this once employers have to log in.
  if (process.env.VERCEL) notFound();

  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    throw new Error(
      "Add SUPABASE_URL and SUPABASE_SECRET_KEY to .env.local. See README.md.",
    );
  }

  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
