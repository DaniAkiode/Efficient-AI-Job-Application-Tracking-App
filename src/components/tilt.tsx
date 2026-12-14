"use client";

import { useRef } from "react";
import styles from "./pass.module.css";

function isStill() {
  const { motion, tilt } = document.documentElement.dataset;
  if (tilt === "off" || motion === "off") return true;
  return (
    motion !== "on" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Turns what's inside towards the mouse, as if it were hanging in the air. */
export function Tilt({ children }: { children: React.ReactNode }) {
  const turning = useRef<HTMLDivElement>(null);

  function turn(x: number, y: number) {
    turning.current?.style.setProperty("--turn-x", `${(-y * 14).toFixed(1)}deg`);
    turning.current?.style.setProperty("--turn-y", `${(x * 22).toFixed(1)}deg`);
  }

  return (
    <div
      className={styles.space}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || isStill()) return;
        const box = event.currentTarget.getBoundingClientRect();
        turn(
          (event.clientX - box.left) / box.width - 0.5,
          (event.clientY - box.top) / box.height - 0.5,
        );
      }}
      onPointerLeave={() => turn(0, 0)}
    >
      <div ref={turning} className={styles.turning}>
        {children}
      </div>
    </div>
  );
}
