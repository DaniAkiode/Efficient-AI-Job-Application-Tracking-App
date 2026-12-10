import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { authCookieOptions } from "./auth-cookies";
import { getAuthSettings } from "./supabase";

/**
 * Supabase Auth, for signing up, logging in and out, and checking who is logged
 * in. It keeps each employer's session in cookies.
 */
export async function getAuth() {
  const cookieStore = await cookies();
  const { url, publishableKey } = getAuthSettings();

  return createServerClient(url, publishableKey, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Pages can't change cookies, only forms and routes can. The proxy
          // keeps sessions fresh instead.
        }
      },
    },
  });
}

/** The ID of the person logged in, or null if nobody is. */
export async function getUserId(): Promise<string | null> {
  // Checking the session reads the clock, to see whether it has run out.
  await io();
  const auth = await getAuth();
  // This checks the session's signature, so it can't be faked.
  const { data } = await auth.auth.getClaims();
  return data?.claims.sub ?? null;
}
