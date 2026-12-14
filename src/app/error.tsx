"use client";

import button from "@/components/button.module.css";
import styles from "./message.module.css";

export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className={styles.message}>
      <h1>Something went wrong</h1>
      <p>Please try again in a moment.</p>
      <button className={button.primary} onClick={() => retry()}>
        Try again
      </button>
    </main>
  );
}
