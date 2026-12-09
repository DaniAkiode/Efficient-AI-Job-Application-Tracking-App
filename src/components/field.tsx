import { useId } from "react";
import styles from "./form.module.css";

type InputProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

/** A form field's label, hint and error message, linked for screen readers. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: (input: InputProps) => React.ReactNode;
}) {
  const id = useId();
  const descriptions = [hint && `${id}-hint`, error && `${id}-error`];

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          {error}
        </p>
      )}
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": descriptions.filter(Boolean).join(" ") || undefined,
      })}
    </div>
  );
}
