import styles from "./pass.module.css";

/** A staff pass: HireFlow's white card with a coloured top and a punched slot. */
export function Pass({
  top,
  children,
  strap = false,
  className = "",
}: {
  top?: React.ReactNode;
  children: React.ReactNode;
  /** Hangs the pass from a lanyard, so it sways. */
  strap?: boolean;
  className?: string;
}) {
  const pass = (
    <div className={`${styles.pass} ${className}`}>
      <div className={styles.top}>
        <span aria-hidden="true" className={styles.slot} />
        {top}
      </div>
      <div className={styles.body}>{children}</div>
    </div>
  );
  if (!strap) return pass;

  return (
    <div className={styles.hanging}>
      <span aria-hidden="true" className={styles.strap} />
      {pass}
    </div>
  );
}
