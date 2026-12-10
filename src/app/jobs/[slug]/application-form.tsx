"use client";

import { useRouter } from "next/navigation";
import {
  ApplicantFields,
  ProblemSummary,
  useApplicantForm,
} from "@/components/applicant-fields";
import button from "@/components/button.module.css";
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
  const { problem, pending, formProps } = useApplicantForm(
    (data) => submitApplication(slug, data),
    "Sorry, we couldn't send your application. Check your internet connection and try again.",
  );

  return (
    <section className={styles.section}>
      <h2>Apply for this job</h2>
      <form {...formProps}>
        <ProblemSummary
          problem={problem}
          notSent="Your application hasn't been sent yet."
        />
        <ApplicantFields errors={problem.errors} />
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

// Stage 11: add how long applications are kept and how to contact the company.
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
