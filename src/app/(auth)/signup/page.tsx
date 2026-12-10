import type { Metadata } from "next";
import Link from "next/link";
import { minPasswordLength } from "@/lib/account";
import { AccountForm } from "../account-form";
import { signUp } from "../actions";
import styles from "../auth.module.css";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <>
      <h1>Sign up</h1>
      <p className={styles.intro}>
        Create a free account for your company, then publish your first job.
      </p>
      <AccountForm
        action={signUp}
        fields={[
          {
            name: "company",
            label: "Company name",
            hint: "Candidates see this on your job pages.",
          },
          { name: "email", label: "Your email address" },
          {
            name: "password",
            label: "Choose a password",
            hint: `At least ${minPasswordLength} characters.`,
          },
        ]}
        newPassword
        submitLabel="Create account"
        pendingLabel="Creating account…"
      />
      <div className={styles.links}>
        <p>
          Already have an account? <Link href="/login">Log in</Link>
        </p>
      </div>
    </>
  );
}
