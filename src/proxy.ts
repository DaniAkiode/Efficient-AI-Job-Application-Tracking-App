import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authCookieOptions } from "./lib/auth-cookies";

/** Pages only for employers who are logged in. Everyone else goes to `to`. */
const loggedInOnly = [
  {
    pages: ["/dashboard", "/vacancies", "/candidates", "/applications"],
    to: "/login",
  },
  // The link in a password reset email logs the employer in first.
  { pages: ["/reset-password"], to: "/forgot-password" },
];

/** Pages that employers who are already logged in don't need. */
const loggedOutOnly = ["/login", "/signup", "/forgot-password"];

function isUnder(path: string, pages: string[]) {
  return pages.some((page) => path === page || path.startsWith(`${page}/`));
}

/**
 * Runs before every employer page. It renews the login session when it's about
 * to run out, and sends visitors to the right page. Each page and form checks
 * the login again before reading any data, so this is only a first check.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error(
      "Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY to .env.local. See README.md.",
    );
  }

  let response = NextResponse.next({ request });

  const auth = createServerClient(url, publishableKey, {
    cookieOptions: authCookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet, headers) {
        // Pass the renewed session on to the page, and back to the browser.
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  const { data } = await auth.auth.getClaims();
  const loggedIn = Boolean(data?.claims.sub);
  const path = request.nextUrl.pathname;

  let destination: string | undefined;
  if (loggedIn && isUnder(path, loggedOutOnly)) {
    destination = "/dashboard";
  } else if (!loggedIn) {
    destination = loggedInOnly.find(({ pages }) => isUnder(path, pages))?.to;
  }
  if (!destination) return response;

  const redirect = NextResponse.redirect(new URL(destination, request.url));
  for (const cookie of response.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  for (const key of ["cache-control", "expires", "pragma"]) {
    const value = response.headers.get(key);
    if (value) redirect.headers.set(key, value);
  }
  return redirect;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/vacancies/:path*",
    "/candidates/:path*",
    "/applications/:path*",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ],
};
