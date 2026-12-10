import type { Metadata } from "next";
import { minPasswordLength } from "@/lib/account";
import { AccountForm } from "../account-form";
import { choosePassword } from "../actions";
import styles from "../auth.module.css";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <>
      <h1>Choose a new password</h1>
      <p className={styles.intro}>
        You&apos;ll use it the next time you log in.
      </p>
      <AccountForm
        action={choosePassword}
        fields={[
          {
            name: "password",
            label: "New password",
            hint: `At least ${minPasswordLength} characters.`,
          },
        ]}
        newPassword
        submitLabel="Save password"
        pendingLabel="Saving…"
      />
    </>
  );
}
