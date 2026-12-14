/**
 * Control characters, which the database can refuse, and characters that make
 * text read backwards, which can disguise a name or a file such as "cvfdp.exe".
 */
const unsafeCharacters = /[\p{Cc}‪-‮⁦-⁩]/gu;

/**
 * Cleans text that someone typed. Symbols such as < and ' are kept, because
 * names and job adverts need them. They're harmless: pages show them as text,
 * and the database never reads them as commands.
 */
export function cleanText(text: string, { multiline = false } = {}) {
  const lines = multiline
    ? // Browsers send line breaks as \r\n, which would count as two characters.
      text.replace(/\r\n?/g, "\n").split("\n")
    : [text.replace(/\s+/g, " ")];

  return lines
    .map((line) => line.replace(/\t/g, " ").replace(unsafeCharacters, ""))
    .join("\n")
    .toWellFormed()
    .trim();
}

/** Reads a text field from a submitted form, and records any mistake in `errors`. */
export function readText(
  form: FormData,
  name: string,
  errors: { [name: string]: string | undefined },
  {
    max,
    missing,
    multiline,
  }: { max: number; missing?: string; multiline?: boolean },
) {
  const value = form.get(name);
  const cleaned =
    typeof value === "string" ? cleanText(value, { multiline }) : "";
  // Text made only of invisible characters would look blank.
  const text = /[\p{L}\p{N}\p{P}\p{S}]/u.test(cleaned) ? cleaned : "";

  if (!text && missing) errors[name] = missing;
  if (text.length > max) {
    errors[name] = `Use ${max.toLocaleString("en-GB")} characters or fewer.`;
  }
  return text;
}

/**
 * Checks an email address is a single, ordinary one. Characters such as commas
 * and < are refused, because they could add more people to an email.
 */
export function isEmail(text: string) {
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/i.test(
    text,
  );
}

/** A link that starts an email to this address, and can't set anything else. */
export function getEmailLink(email: string) {
  return `mailto:${encodeURIComponent(email).replace("%40", "@")}`;
}
