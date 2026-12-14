"use client";

import { useRouter } from "next/navigation";
import {
  ApplicantFields,
  ProblemSummary,
  useApplicantForm,
} from "@/components/applicant-fields";
import button from "@/components/button.module.css";
import { Pass } from "@/components/pass";
import { getPrivacyNotice, icoUrl } from "@/lib/privacy";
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
    <Pass top={<h2 className={styles.heading}>Apply for this job</h2>}>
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
    </Pass>
  );
}

function PrivacyNotice({ companyName }: Pick<Props, "companyName">) {
  const { use, rights } = getPrivacyNotice(companyName);

  return (
    <div className={styles.privacy}>
      <h3>How your information is used</h3>
      <p>{use}</p>
      <p>
        {rights} You can also complain to the{" "}
        <a href={icoUrl}>Information Commissioner&apos;s Office</a>.
      </p>
    </div>
  );
}
