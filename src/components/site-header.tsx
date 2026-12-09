import Link from "next/link";
import styles from "./site-header.module.css";

/** The bar across the top of the page. Any links go after the logo. */
export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href="/" className={styles.logo}>
          HireFlow
        </Link>
        {children}
      </div>
    </header>
  );
}
