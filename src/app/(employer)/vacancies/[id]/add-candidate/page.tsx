import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { areEmailsOn } from "@/lib/email";
import { getVacancy } from "@/lib/vacancy-data";
import styles from "../../../pages.module.css";
import { CandidateForm } from "./candidate-form";

type Props = PageProps<"/vacancies/[id]/add-candidate">;

export const metadata: Metadata = { title: "Add a candidate" };

export default function AddCandidatePage({ params }: Props) {
  return (
    <Suspense fallback={<p className={styles.muted}>Loading vacancy…</p>}>
      <AddCandidate params={params} />
    </Suspense>
  );
}

async function AddCandidate({ params }: Pick<Props, "params">) {
  const vacancy = await getVacancy((await params).id);
  if (!vacancy || vacancy.status === "draft") notFound();

  return (
    <>
      <div className={styles.heading}>
        <div>
          <h1>Add a candidate</h1>
          <p className={styles.muted}>For {vacancy.title}</p>
        </div>
      </div>
      <p className={styles.intro}>
        Use this for someone who applied another way, such as by email or in
        person. Make sure they know you&apos;re keeping their details.
        {areEmailsOn() &&
          " We'll also email them a privacy notice about it."}
      </p>
      <CandidateForm vacancyId={vacancy.id} />
    </>
  );
}
