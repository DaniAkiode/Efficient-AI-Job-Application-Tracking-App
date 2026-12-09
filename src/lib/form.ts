/** Reads a text field from a submitted form, and records any mistake in `errors`. */
export function readText(
  form: FormData,
  name: string,
  errors: { [name: string]: string | undefined },
  { max, missing }: { max: number; missing?: string },
) {
  const value = form.get(name);
  // Browsers send line breaks as \r\n, which would count as two characters.
  const text =
    typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";

  if (!text && missing) errors[name] = missing;
  if (text.length > max) {
    errors[name] = `Use ${max.toLocaleString("en-GB")} characters or fewer.`;
  }
  return text;
}
