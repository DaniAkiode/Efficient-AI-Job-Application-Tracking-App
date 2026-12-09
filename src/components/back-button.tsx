"use client";

import { useRouter } from "next/navigation";
import styles from "./back-button.module.css";

/** Goes to the previous page, or home if this is the first page in the tab. */
export function BackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      className={styles.back}
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push("/");
      }}
    >
      <span aria-hidden="true">←</span> Back
    </button>
  );
}
