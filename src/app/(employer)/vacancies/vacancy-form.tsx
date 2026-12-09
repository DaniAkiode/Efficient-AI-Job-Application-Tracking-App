"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState } from "react";
import button from "@/components/button.module.css";
import { Field } from "@/components/field";
import form from "@/components/form.module.css";
import {
  jobTypes,
  maxLengths,
  type VacancyDetails,
  type VacancyErrors,
} from "@/lib/vacancy";

type Props = {
  action: (previous: VacancyErrors, form: FormData) => Promise<VacancyErrors>;
  vacancy?: VacancyDetails;
  submitLabel: string;
  cancelHref: string;
};

export function VacancyForm(props: Props) {
  // Next.js keeps hidden pages in memory. This key starts a fresh form each time
  // the page is opened, so it never shows what was typed on an earlier visit.
  const { bfcacheId } = useRouter();
  return <Form key={bfcacheId} {...props} />;
}

function Form({ action, vacancy, submitLabel, cancelHref }: Props) {
  const [errors, formAction, pending] = useActionState(action, {});

  return (
    <form
      className={form.form}
      action={formAction}
      onSubmit={(event) => {
        // Submitting this way keeps what was typed if there are mistakes to fix.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      {Object.keys(errors).length > 0 && (
        <p role="alert" className={form.summary}>
          Your vacancy hasn&apos;t been saved yet. Check the fields marked
          below.
        </p>
      )}

      <Field label="Job title" error={errors.title}>
        {(field) => (
          <input
            {...field}
            name="title"
            defaultValue={vacancy?.title}
            required
            maxLength={maxLengths.title}
          />
        )}
      </Field>

      <Field label="Location" error={errors.location}>
        {(field) => (
          <input
            {...field}
            name="location"
            defaultValue={vacancy?.location}
            required
            maxLength={maxLengths.location}
          />
        )}
      </Field>

      <Field label="Job type" error={errors.job_type}>
        {(field) => (
          <select
            {...field}
            name="job_type"
            defaultValue={vacancy?.job_type ?? ""}
            required
          >
            <option value="" disabled>
              Choose a job type
            </option>
            {Object.entries(jobTypes).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field
        label="Salary"
        hint="Optional. For example, £28,000 a year or £13.50 an hour."
        error={errors.salary}
      >
        {(field) => (
          <input
            {...field}
            name="salary"
            defaultValue={vacancy?.salary ?? ""}
            maxLength={maxLengths.salary}
          />
        )}
      </Field>

      <Field
        label="Description"
        hint="What the job involves, what you're looking for and what you offer."
        error={errors.description}
      >
        {(field) => (
          <textarea
            {...field}
            name="description"
            defaultValue={vacancy?.description}
            required
            rows={12}
            maxLength={maxLengths.description}
          />
        )}
      </Field>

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
