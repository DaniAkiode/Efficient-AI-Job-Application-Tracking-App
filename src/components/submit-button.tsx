"use client";

import { useFormStatus } from "react-dom";
import styles from "./button.module.css";

export function SubmitButton({
  children,
  variant = "primary",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "danger";
}) {
  const { pending } = useFormStatus();
  return (
    <button className={styles[variant]} disabled={pending}>
      {children}
    </button>
  );
}
