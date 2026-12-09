"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { startTransition, useActionState } from "react";
import button from "@/components/button.module.css";
import { Field } from "@/components/field";
import form from "@/components/form.module.css";
import {
  maxLengths,
  readApplicationForm,
  type ApplicationProblem,
} from "@/lib/application";
import { submitApplication } from "./actions";
import styles from "./application-form.module.css";

type Props = { slug: string; companyName: string };

export function ApplicationForm(props: Props) {
  // Next.js keeps hidden pages in memory. This key starts a fresh form when
  // someone comes back to the job after applying.
  const { bfcacheId } = useRouter();
  return <Form key={bfcacheId} {...props} />;
}

function Form({ slug, companyName }: Props) {
  const [{ errors, ...problem }, formAction, pending] = useActionState(send, {
    errors: {},
  });

  async function send(
    _previous: ApplicationProblem,
    data: FormData,
  ): Promise<ApplicationProblem> {
    // Check it here first, so mistakes show up before the CV is uploaded.
    const check = readApplicationForm(data);
    if ("errors" in check) return check;

    try {
      return await submitApplication(slug, data);
    } catch (error) {
      unstable_rethrow(error);
      return {
        errors: {},
        message:
          "Sorry, we couldn't send your application. Check your internet connection and try again.",
      };
    }
  }

  const message =
    problem.message ??
    (Object.keys(errors).length > 0 &&
      "Your application hasn't been sent yet. Check the fields marked below.");

  return (
    <section className={styles.section}>
      <h2>Apply for this job</h2>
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
        {message && (
          <p role="alert" className={form.summary}>
            {message}
          </p>
        )}

        <Field label="Full name" error={errors.name}>
          {(field) => (
            <input
              {...field}
              name="name"
              autoComplete="name"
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
              autoComplete="email"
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
              autoComplete="tel"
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

        <PrivacyNotice companyName={companyName} />

        <div className={button.group}>
          <button className={button.primary} disabled={pending}>
            {pending ? "Sending…" : "Send application"}
          </button>
        </div>
      </form>
    </section>
  );
}

// Stage 9: add how long applications are kept and how to contact the company.
function PrivacyNotice({ companyName }: Pick<Props, "companyName">) {
  return (
    <div className={styles.privacy}>
      <h3>How your information is used</h3>
      <p>
        {companyName} will use your details and CV to consider you for this job
        and to contact you about it. The legal basis is {companyName}&apos;s
        legitimate interest in recruiting staff. HireFlow, the service that runs
        this page, stores them privately on {companyName}&apos;s behalf.
      </p>
      <p>
        You can ask {companyName} for a copy of your information, ask them to
        correct or delete it, or object to how it&apos;s used. You can also
        complain to the{" "}
        <a href="https://ico.org.uk/make-a-complaint/">
          Information Commissioner&apos;s Office
        </a>
        .
      </p>
    </div>
  );
}
