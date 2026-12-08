"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useId } from "react";
import button from "@/components/button.module.css";
import {
  jobTypes,
  maxLengths,
  type VacancyDetails,
  type VacancyErrors,
} from "@/lib/vacancy";
import styles from "./vacancy-form.module.css";

type Props = {
  action: (previous: VacancyErrors, form: FormData) => Promise<VacancyErrors>;
  vacancy?: VacancyDetails;
  submitLabel: string;
  cancelHref: string;
};

const hints: Partial<Record<keyof VacancyDetails, string>> = {
  salary: "Optional. For example, £28,000 a year or £13.50 an hour.",
  description:
    "What the job involves, what you're looking for and what you offer.",
};

export function VacancyForm(props: Props) {
  // Next.js keeps hidden pages in memory. This key starts a fresh form each time
  // the page is opened, so it never shows what was typed on an earlier visit.
  const { bfcacheId } = useRouter();
  return <Form key={bfcacheId} {...props} />;
}

function Form({ action, vacancy, submitLabel, cancelHref }: Props) {
  const [errors, formAction, pending] = useActionState(action, {});
  const formId = useId();

  function label(name: keyof VacancyDetails, text: string) {
    const id = `${formId}-${name}`;
    return (
      <>
        <label htmlFor={id}>{text}</label>
        {hints[name] && (
          <p id={`${id}-hint`} className={styles.hint}>
            {hints[name]}
          </p>
        )}
        {errors[name] && (
          <p id={`${id}-error`} className={styles.error}>
            {errors[name]}
          </p>
        )}
      </>
    );
  }

  function field(name: keyof VacancyDetails) {
    const id = `${formId}-${name}`;
    const descriptions = [
      hints[name] && `${id}-hint`,
      errors[name] && `${id}-error`,
    ].filter(Boolean);

    return {
      id,
      name,
      defaultValue: vacancy?.[name] ?? "",
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": descriptions.join(" ") || undefined,
    };
  }

  return (
    <form
      className={styles.form}
      action={formAction}
      onSubmit={(event) => {
        // Submitting this way keeps what was typed if there are mistakes to fix.
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => formAction(form));
      }}
    >
      {Object.keys(errors).length > 0 && (
        <p role="alert" className={styles.summary}>
          Your vacancy hasn&apos;t been saved yet. Check the fields marked
          below.
        </p>
      )}

      <div className={styles.field}>
        {label("title", "Job title")}
        <input {...field("title")} required maxLength={maxLengths.title} />
      </div>

      <div className={styles.field}>
        {label("location", "Location")}
        <input
          {...field("location")}
          required
          maxLength={maxLengths.location}
        />
      </div>

      <div className={styles.field}>
        {label("job_type", "Job type")}
        <select {...field("job_type")} required>
          <option value="" disabled>
            Choose a job type
          </option>
          {Object.entries(jobTypes).map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        {label("salary", "Salary")}
        <input {...field("salary")} maxLength={maxLengths.salary} />
      </div>

      <div className={styles.field}>
        {label("description", "Description")}
        <textarea
          {...field("description")}
          required
          rows={12}
          maxLength={maxLengths.description}
        />
      </div>

      <div className={button.group}>
        <button className={button.primary} disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <Link href={cancelHref} className={button.secondary}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
