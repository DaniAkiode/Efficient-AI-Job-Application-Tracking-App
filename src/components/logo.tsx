import Link from "next/link";
import styles from "./logo.module.css";

/** A staff pass, with HireFlow's name beside it. */
export function Logo() {
  return (
    <Link href="/" className={styles.logo}>
      <svg aria-hidden="true" width="28" height="28" viewBox="0 0 30 30">
        <rect x="4" y="1" width="22" height="28" rx="5" className={styles.top} />
        <path
          d="M4 17h22v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"
          className={styles.bottom}
        />
        <rect x="10.5" y="5" width="9" height="3" rx="1.5" fill="#070a0a" />
      </svg>
      HireFlow
    </Link>
  );
}
