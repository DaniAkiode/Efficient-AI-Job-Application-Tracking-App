import { readText } from "./form";

export const maxLengths = { company: 100, email: 254, password: 72 };
export const minPasswordLength = 8;

export type AccountField = "company" | "email" | "password";

export type AccountErrors = Partial<Record<AccountField, string>>;

/** What an account form shows after it's sent. */
export type AccountFormState = {
  errors: AccountErrors;
  /** A problem with the whole form, rather than one field. */
  message?: string;
  /** Shown instead of the form once it has worked. */
  done?: string;
};

/**
 * Checks the fields of an account form. `newPassword` applies the rules for
 * choosing a password, rather than typing one in to log in.
 */
export function readAccountForm(
  form: FormData,
  fields: AccountField[],
  { newPassword = false } = {},
) {
  const errors: AccountErrors = {};

  const company = fields.includes("company")
    ? readText(form, "company", errors, {
        max: maxLengths.company,
        missing: "Enter your company's name.",
      })
    : "";

  let email = "";
  if (fields.includes("email")) {
    email = readText(form, "email", errors, {
      max: maxLengths.email,
      missing: "Enter your email address.",
    }).toLowerCase();
    if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(email)) {
      errors.email = "Enter an email address like name@example.com.";
    }
  }

  // Passwords are used exactly as typed, spaces and all.
  const value = form.get("password");
  const password = typeof value === "string" ? value : "";
  if (fields.includes("password")) {
    if (!password) {
      errors.password = newPassword
        ? "Choose a password."
        : "Enter your password.";
    } else if (newPassword && password.length < minPasswordLength) {
      errors.password = `Use at least ${minPasswordLength} characters.`;
    } else if (newPassword && password.length > maxLengths.password) {
      errors.password = `Use ${maxLengths.password} characters or fewer.`;
    }
  }

  return { company, email, password, errors };
}
