import "server-only";
import { createHash } from "node:crypto";

/**
 * Checks whether a password has appeared in a data breach, using the free Pwned
 * Passwords service. Supabase only offers this check on its paid plans.
 *
 * The password never leaves the server: only the first 5 characters of its
 * SHA-1 hash are sent, and the service returns every leaked hash that starts
 * with them, so it can't tell which password was checked.
 *
 * If the service can't be reached, the password is allowed, so an outage there
 * never stops anyone signing up.
 */
export async function isLeakedPassword(password: string): Promise<boolean> {
  const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  try {
    const response = await fetch(
      `https://api.pwnedpasswords.com/range/${prefix}`,
      {
        // Padding makes every answer a similar size, so even its length gives nothing away.
        headers: { "Add-Padding": "true" },
        signal: AbortSignal.timeout(3000),
        cache: "no-store",
      },
    );
    if (!response.ok) return false;

    const lines = (await response.text()).split("\n");
    return lines.some((line) => {
      const [leakedSuffix, count] = line.trim().split(":");
      // Padding lines have a count of 0.
      return leakedSuffix === suffix && Number(count) > 0;
    });
  } catch (error) {
    console.error("Couldn't check for a leaked password", error);
    return false;
  }
}
