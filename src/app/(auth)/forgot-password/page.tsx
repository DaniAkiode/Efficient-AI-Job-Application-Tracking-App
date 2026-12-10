import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "../account-form";
import { sendPasswordReset } from "../actions";
import styles from "../auth.module.css";

export const metadata: Metadata = { title: "Forgotten password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1>Forgotten your password?</h1>
      <p className={styles.intro}>
        We&apos;ll email you a link to choose a new one.
      </p>
      <AccountForm
        action={sendPasswordReset}
        fields={[{ name: "email", label: "Email address" }]}
        submitLabel="Send link"
        pendingLabel="Sending…"
      />
      <div className={styles.links}>
        <Link href="/login">Back to log in</Link>
      </div>
    </>
  );
}
