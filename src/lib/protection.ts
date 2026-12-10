import "server-only";
import { createHmac } from "node:crypto";
import { checkBotId } from "botid/server";
import { headers } from "next/headers";
import { getDatabase } from "./supabase";

/**
 * How often each public form can be sent, from one internet address and, where
 * the form has one, for one email address. Times are in minutes.
 */
const limits = {
  signUp: { perAddress: [5, 60] },
  logIn: { perAddress: [20, 15], perEmail: [10, 15] },
  passwordReset: { perAddress: [5, 60], perEmail: [3, 60] },
  application: { perAddress: [10, 60] },
} satisfies Record<
  string,
  { perAddress: [number, number]; perEmail?: [number, number] }
>;

export type ProtectedForm = keyof typeof limits;

/** Why a form was refused. */
export type Refusal = "bot" | "too_many";

export const refusalMessages: Record<Refusal, string> = {
  bot: "We couldn't check that this was sent by a person. Please refresh the page and try again.",
  too_many:
    "This has been tried too many times. Please wait a while and try again.",
};

/**
 * Scrambles an address or email before it's stored, so the database never holds
 * the real one. The secret key makes it impossible to work backwards.
 */
function scramble(value: string) {
  return createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "")
    .update(value)
    .digest("base64url")
    .slice(0, 32);
}

/** The visitor's internet address. On Vercel, this header can't be faked. */
async function getAddress() {
  const request = await headers();
  return (
    request.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.get("x-real-ip") ||
    "unknown"
  );
}

async function hit(key: string, [limit, minutes]: [number, number]) {
  const database = await getDatabase();
  const { data } = await database
    .rpc("hit_rate_limit", {
      p_key: key,
      p_limit: limit,
      p_seconds: minutes * 60,
    })
    .throwOnError();
  return data as boolean;
}

/**
 * Checks a public form before it does anything: that a person sent it, rather
 * than a bot, and that it hasn't been sent too often. Returns why it was
 * refused, or null if it can go ahead.
 */
export async function checkForm(
  form: ProtectedForm,
  email?: string,
): Promise<Refusal | null> {
  // Always "human" on your own computer. See the botid package.
  const { isBot } = await checkBotId();
  if (isBot) return "bot";

  const rules: { perAddress: [number, number]; perEmail?: [number, number] } =
    limits[form];
  const checks = [
    hit(`${form}:address:${scramble(await getAddress())}`, rules.perAddress),
  ];
  if (rules.perEmail && email) {
    checks.push(hit(`${form}:email:${scramble(email)}`, rules.perEmail));
  }

  const allowed = await Promise.all(checks);
  return allowed.every(Boolean) ? null : "too_many";
}
