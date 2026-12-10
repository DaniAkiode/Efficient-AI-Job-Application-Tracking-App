import type { Metadata } from "next";
import Link from "next/link";
import styles from "../auth.module.css";

export const metadata: Metadata = { title: "Link expired" };

export default function LinkExpiredPage() {
  return (
    <>
      <h1>This link has expired</h1>
      <p className={styles.intro}>
        Links in our emails work once, and only in the browser where you asked
        for them.
      </p>
      <div className={styles.links}>
        <p>
          Confirming your email? It may already be done:{" "}
          <Link href="/login">try logging in</Link>.
        </p>
        <p>
          Choosing a new password?{" "}
          <Link href="/forgot-password">Ask for a new link</Link>.
        </p>
      </div>
    </>
  );
}
