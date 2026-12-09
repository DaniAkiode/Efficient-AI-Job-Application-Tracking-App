/** Checks an ID from a web address. The database rejects badly formed ones. */
export function isId(value: string) {
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}
