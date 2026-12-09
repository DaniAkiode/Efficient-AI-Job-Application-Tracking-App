import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { SubmitButton } from "@/components/submit-button";
import { getCandidate } from "@/lib/candidate-data";
import styles from "../../../pages.module.css";
import { deleteCandidate } from "../../actions";

type Props = PageProps<"/candidates/[id]/delete">;

export const metadata: Metadata = { title: "Delete candidate" };

export default function DeleteCandidatePage({ params }: Props) {
  return (
    <Suspense fallback={<p className={styles.muted}>Loading candidate…</p>}>
      <Confirm params={params} />
    </Suspense>
  );
}

async function Confirm({ params }: Pick<Props, "params">) {
  const candidate = await getCandidate((await params).id);
  if (!candidate) notFound();

  const count = candidate.applications.length;
  const things =
    count === 1 ? "their application and CV" : `all ${count} of their applications and CVs`;

  return (
    <>
      <div className={styles.heading}>
        <h1>Delete {candidate.name}?</h1>
      </div>
      <section className={styles.card}>
        <p>
          This permanently deletes {candidate.name}&apos;s contact details and{" "}
          {things}. You can&apos;t undo it.
        </p>
        <form
          action={deleteCandidate.bind(null, candidate.id)}
          className={`${button.group} ${styles.actions}`}
        >
          <SubmitButton variant="danger">Yes, delete candidate</SubmitButton>
          <Link
            href={`/candidates/${candidate.id}`}
            className={button.secondary}
          >
            Cancel
          </Link>
        </form>
      </section>
    </>
  );
}
