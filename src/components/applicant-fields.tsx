"use client";

import { unstable_rethrow } from "next/navigation";
import { startTransition, useActionState } from "react";
import {
  maxLengths,
  readApplicationForm,
  type ApplicationErrors,
  type ApplicationProblem,
} from "@/lib/application";
import { Field } from "./field";
import form from "./form.module.css";

/**
 * Runs an application form: checks it in the browser first, so mistakes show up
 * before the CV is uploaded, then sends it to `submit`.
 */
export function useApplicantForm(
  submit: (data: FormData) => Promise<ApplicationProblem>,
  failure: string,
) {
  const [problem, formAction, pending] = useActionState(
    async (_previous: ApplicationProblem, data: FormData) => {
      const check = readApplicationForm(data);
      if ("errors" in check) return check;

      try {
        return await submit(data);
      } catch (error) {
        unstable_rethrow(error);
        return { errors: {}, message: failure };
      }
    },
    { errors: {} },
  );

  return {
    problem,
    pending,
    formProps: {
      className: form.form,
      action: formAction,
      onSubmit(event: React.FormEvent<HTMLFormElement>) {
        // Submitting this way keeps what was typed if there are mistakes to fix.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      },
    },
  };
}

/** The message above the form, if anything went wrong. */
export function ProblemSummary({
  problem,
  notSent,
}: {
  problem: ApplicationProblem;
  notSent: string;
}) {
  const message =
    problem.message ??
    (Object.keys(problem.errors).length > 0 &&
      `${notSent} Check the fields marked below.`);

  return (
    message && (
      <p role="alert" className={form.summary}>
        {message}
      </p>
    )
  );
}

/** Name, email, phone and CV. Turn `autoComplete` off when filling in for someone else. */
export function ApplicantFields({
  errors,
  autoComplete = true,
}: {
  errors: ApplicationErrors;
  autoComplete?: boolean;
}) {
  const auto = (value: string) => (autoComplete ? value : "off");

  return (
    <>
      <Field label="Full name" error={errors.name}>
        {(field) => (
          <input
            {...field}
            name="name"
            autoComplete={auto("name")}
            required
            maxLength={maxLengths.name}
          />
        )}
      </Field>

      <Field label="Email" error={errors.email}>
        {(field) => (
          <input
            {...field}
            name="email"
            type="email"
            autoComplete={auto("email")}
            required
            maxLength={maxLengths.email}
          />
        )}
      </Field>

      <Field label="Phone" hint="Optional." error={errors.phone}>
        {(field) => (
          <input
            {...field}
            name="phone"
            type="tel"
            autoComplete={auto("tel")}
            maxLength={maxLengths.phone}
          />
        )}
      </Field>

      <Field
        label="CV"
        hint="A PDF or Word (.docx) file, up to 4 MB."
        error={errors.cv}
      >
        {(field) => (
          <input
            {...field}
            name="cv"
            type="file"
            accept=".pdf,.docx"
            required
          />
        )}
      </Field>
    </>
  );
}
