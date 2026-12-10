import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "../account-form";
import { logIn } from "../actions";
import styles from "../auth.module.css";

export const metadata: Metadata = { title: "Log in" };

export default function LogInPage() {
  return (
    <>
      <h1>Log in</h1>
      <p className={styles.intro}>Welcome back to HireFlow.</p>
      <AccountForm
        action={logIn}
        fields={[
          { name: "email", label: "Email address" },
          { name: "password", label: "Password" },
        ]}
        submitLabel="Log in"
        pendingLabel="Logging in…"
      />
      <div className={styles.links}>
        <Link href="/forgot-password">Forgotten your password?</Link>
        <p>
          New to HireFlow? <Link href="/signup">Sign up</Link>
        </p>
      </div>
    </>
  );
}
