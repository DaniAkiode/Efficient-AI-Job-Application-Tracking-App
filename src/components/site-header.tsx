import { DisplaySettings } from "./display-settings";
import { Logo } from "./logo";
import styles from "./site-header.module.css";

/** The bar across the top of public pages. Any links go on the right. */
export function SiteHeader({ children }: { children?: React.ReactNode }) {
  return (
    <header className={styles.header}>
      <Logo />
      <div className={styles.links}>
        <DisplaySettings className={styles.link} />
        {children}
      </div>
    </header>
  );
}
