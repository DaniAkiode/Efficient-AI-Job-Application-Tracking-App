"use server";

import type { AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { readAccountForm, type AccountFormState } from "@/lib/account";
import { getAuth } from "@/lib/auth";
import { isLeakedPassword } from "@/lib/leaked-passwords";
import {
  checkForm,
  refusalMessages,
  type ProtectedForm,
} from "@/lib/protection";

const tryLater: AccountFormState = {
  errors: {},
  message: "Something went wrong. Please try again in a few minutes.",
};

const tooManyEmails: AccountFormState = {
  errors: {},
  message:
    "We've sent too many emails in the last hour. Please try again later.",
};

/** This site's address, for the links in account emails. */
async function getSiteAddress() {
  const request = await headers();
  const origin = request.get("origin");
  if (origin) return origin;
  return `https://${request.get("host")}`;
}

/** Refuses bots, and forms sent too often. Returns null if the form can go ahead. */
async function protect(
  form: ProtectedForm,
  email: string,
): Promise<AccountFormState | null> {
  const refusal = await checkForm(form, email);
  return refusal && { errors: {}, message: refusalMessages[refusal] };
}

const leaked: AccountFormState = {
  errors: {
    password:
      "This password has appeared in a data breach, so it's easy to guess. Choose a different one.",
  },
};

function isRateLimit(error: AuthError) {
  return error.status === 429 || error.code === "over_email_send_rate_limit";
}

export async function signUp(
  _previous: AccountFormState,
  form: FormData,
): Promise<AccountFormState> {
  const { company, email, password, errors } = readAccountForm(
    form,
    ["company", "email", "password"],
    { newPassword: true },
  );
  if (Object.keys(errors).length > 0) return { errors };

  const refused = await protect("signUp", email);
  if (refused) return refused;
  if (await isLeakedPassword(password)) return leaked;

  const auth = await getAuth();
  const { data, error } = await auth.auth.signUp({
    email,
    password,
    options: {
      // The database creates the company from this. See the accounts migration.
      data: { company_name: company },
      emailRedirectTo: `${await getSiteAddress()}/auth/confirm`,
    },
  });

  if (error) {
    if (error.code === "user_already_exists") {
      return {
        errors: {
          email:
            "There's already an account with this email address. Log in instead.",
        },
      };
    }
    if (error.code === "weak_password") {
      return { errors: { password: "Choose a harder password to guess." } };
    }
    if (error.code === "email_address_invalid") {
      return {
        errors: { email: "Enter an email address that can receive emails." },
      };
    }
    if (isRateLimit(error)) return tooManyEmails;
    console.error("Couldn't sign up", error);
    return tryLater;
  }

  // Logged in straight away, unless Supabase asks people to confirm their email.
  if (data.session) redirect("/dashboard");

  return {
    errors: {},
    done: `We've sent a link to ${email}. Open it to finish signing up.`,
  };
}

export async function logIn(
  _previous: AccountFormState,
  form: FormData,
): Promise<AccountFormState> {
  const { email, password, errors } = readAccountForm(form, [
    "email",
    "password",
  ]);
  if (Object.keys(errors).length > 0) return { errors };

  const refused = await protect("logIn", email);
  if (refused) return refused;

  const auth = await getAuth();
  const { error } = await auth.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "invalid_credentials") {
      return {
        errors: {},
        message:
          "The email address or password is wrong. Check them and try again.",
      };
    }
    if (error.code === "email_not_confirmed") {
      return {
        errors: {},
        message:
          "Confirm your email address first, using the link we sent when you signed up.",
      };
    }
    if (isRateLimit(error)) {
      return {
        errors: {},
        message: "Too many tries. Please wait a few minutes.",
      };
    }
    console.error("Couldn't log in", error);
    return tryLater;
  }

  redirect("/dashboard");
}

export async function sendPasswordReset(
  _previous: AccountFormState,
  form: FormData,
): Promise<AccountFormState> {
  const { email, errors } = readAccountForm(form, ["email"]);
  if (Object.keys(errors).length > 0) return { errors };

  const refused = await protect("passwordReset", email);
  if (refused) return refused;

  const auth = await getAuth();
  const { error } = await auth.auth.resetPasswordForEmail(email, {
    redirectTo: `${await getSiteAddress()}/auth/confirm?next=/reset-password`,
  });

  if (error) {
    if (isRateLimit(error)) return tooManyEmails;
    console.error("Couldn't send a password reset", error);
    return tryLater;
  }

  // The same message either way, so nobody can use this to find out who has an account.
  return {
    errors: {},
    done: `If there's an account for ${email}, we've sent it a link to choose a new password. The link works once.`,
  };
}

export async function choosePassword(
  _previous: AccountFormState,
  form: FormData,
): Promise<AccountFormState> {
  const { password, errors } = readAccountForm(form, ["password"], {
    newPassword: true,
  });
  if (Object.keys(errors).length > 0) return { errors };

  if (await isLeakedPassword(password)) return leaked;

  const auth = await getAuth();
  const { error } = await auth.auth.updateUser({ password });

  if (error) {
    if (error.code === "same_password") {
      return {
        errors: { password: "Choose a different password from your old one." },
      };
    }
    if (error.code === "weak_password") {
      return { errors: { password: "Choose a harder password to guess." } };
    }
    if (error.name === "AuthSessionMissingError") redirect("/forgot-password");
    console.error("Couldn't change a password", error);
    return tryLater;
  }

  redirect("/dashboard");
}

export async function logOut() {
  const auth = await getAuth();
  // Only this browser. Any other devices stay logged in.
  await auth.auth.signOut({ scope: "local" });
  redirect("/login");
}
