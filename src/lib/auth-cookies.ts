/**
 * Settings for the login cookies. Only the server uses them, so scripts in the
 * page can't read them, and on the live site they're only sent over HTTPS.
 */
export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
} as const;
