import type { Metadata } from "next";
import Link from "next/link";
import styles from "./message.module.css";

export const metadata: Metadata = { title: "Page not found – HireFlow" };

export default function NotFound() {
  return (
    <main className={styles.message}>
      <h1>Page not found</h1>
      <p>The link may be wrong, or the page may no longer be available.</p>
      <Link href="/">Go to the home page</Link>
    </main>
  );
}
