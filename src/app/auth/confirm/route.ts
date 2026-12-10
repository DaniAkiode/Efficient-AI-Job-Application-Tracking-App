import type { EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { getAuth } from "@/lib/auth";

/** Where a link may lead. Anything else goes to the dashboard. */
const destinations = ["/dashboard", "/reset-password"];

/**
 * Where the links in account emails lead, such as confirming an email address
 * or resetting a password. It logs the employer in, then moves them on.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const next = searchParams.get("next") ?? "";
  const destination = destinations.includes(next) ? next : "/dashboard";

  const auth = await getAuth();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  let error: unknown = "No code in the link";
  if (code) {
    ({ error } = await auth.auth.exchangeCodeForSession(code));
  } else if (tokenHash && type) {
    ({ error } = await auth.auth.verifyOtp({ token_hash: tokenHash, type }));
  }

  redirect(error ? "/link-expired" : destination);
}
