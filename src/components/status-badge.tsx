import { statuses, type Status } from "@/lib/vacancy";
import styles from "./status-badge.module.css";

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      {statuses[status]}
    </span>
  );
}
