import { stages, type Stage } from "@/lib/pipeline";
import stageStyles from "./stage.module.css";
import styles from "./status-badge.module.css";

/** Where a candidate is in the pipeline. */
export function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span className={`${styles.badge} ${stageStyles[stage]}`}>
      {stages[stage]}
    </span>
  );
}
