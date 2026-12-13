import "server-only";

/** Resend's test sender. It only delivers to the address of your own Resend account. */
const testSender = "HireFlow <onboarding@resend.dev>";

export type Email = { to: string; subject: string; text: string };

/** Without a Resend key, as on the live site until Stage 11, HireFlow sends no emails. */
export function areEmailsOn() {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Sends an email through Resend. Returns whether Resend accepted it, and never
 * throws, because a failed email shouldn't undo what it was about.
 */
export async function sendEmail({ to, subject, text }: Email): Promise<boolean> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || testSender,
        to,
        // A subject has to be a single line.
        subject: subject.replace(/\s+/g, " "),
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return true;

    console.error(
      `Resend refused an email (${response.status})`,
      await response.text(),
    );
  } catch (error) {
    console.error("Couldn't reach Resend", error);
  }
  return false;
}
