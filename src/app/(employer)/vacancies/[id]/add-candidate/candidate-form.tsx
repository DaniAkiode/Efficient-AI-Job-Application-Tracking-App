"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ApplicantFields,
  ProblemSummary,
  useApplicantForm,
} from "@/components/applicant-fields";
import button from "@/components/button.module.css";
import { addCandidate } from "./actions";

type Props = { vacancyId: string };

export function CandidateForm(props: Props) {
  // Next.js keeps hidden pages in memory. This key starts a fresh form each time.
  const { bfcacheId } = useRouter();
  return <Form key={bfcacheId} {...props} />;
}

function Form({ vacancyId }: Props) {
  const { problem, pending, formProps } = useApplicantForm(
    (data) => addCandidate(vacancyId, data),
    "Sorry, we couldn't add this candidate. Check your internet connection and try again.",
  );

  return (
    <form {...formProps}>
      <ProblemSummary
        problem={problem}
        notSent="This candidate hasn't been added yet."
      />
      <ApplicantFields errors={problem.errors} autoComplete={false} />
      <div className={button.group}>
        <button className={button.primary} disabled={pending}>
          {pending ? "Adding…" : "Add candidate"}
        </button>
        <Link href={`/vacancies/${vacancyId}`} className={button.secondary}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
