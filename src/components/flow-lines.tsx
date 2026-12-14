import styles from "./flow-lines.module.css";

const count = 11;

/** Lines that gather into one, like many applications leading to one hire. */
const lines = Array.from({ length: count }, (_, index) => {
  const start = 20 + index * (560 / (count - 1));
  const end = 300 + (index - (count - 1) / 2) * 7;
  return {
    path: `M-20 ${start}C420 ${start} 560 ${end} 1240 ${end}`,
    delay: `${-((index * 1.7) % 6).toFixed(1)}s`,
  };
});

/** Decoration behind a page's heading. The page's container must be positioned. */
export function FlowLines({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 600"
      preserveAspectRatio="none"
      className={`${styles.lines} ${className}`}
    >
      {lines.map(({ path, delay }) => (
        <g key={path}>
          <path d={path} className={styles.line} />
          <path
            d={path}
            pathLength={100}
            className={styles.pulse}
            style={{ "--delay": delay } as React.CSSProperties}
          />
        </g>
      ))}
    </svg>
  );
}
