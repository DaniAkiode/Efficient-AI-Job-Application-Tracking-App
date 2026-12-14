import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { SubmitButton } from "@/components/submit-button";
import { getVacancy } from "@/lib/vacancy-data";
import { countApplications } from "@/lib/vacancy-deletion";
import styles from "../../../pages.module.css";
import { deleteVacancy } from "../../actions";

type Props = PageProps<"/vacancies/[id]/delete">;

export const metadata: Metadata = { title: "Delete vacancy" };

export default function DeleteVacancyPage({ params }: Props) {
  return (
    <Suspense fallback={<p className={styles.muted}>Loading vacancy…</p>}>
      <Confirm params={params} />
    </Suspense>
  );
}

async function Confirm({ params }: Pick<Props, "params">) {
  const vacancy = await getVacancy((await params).id);
  if (!vacancy) notFound();

  const count = await countApplications(vacancy.id);

  return (
    <>
      <div className={styles.heading}>
        <h1>Delete {vacancy.title}?</h1>
      </div>
      <section className={styles.card}>
        {count === 0 ? (
          <p>
            This permanently deletes the vacancy. Nobody has applied for it. You
            can&apos;t undo it.
          </p>
        ) : (
          <p>
            This permanently deletes the vacancy and{" "}
            <strong>
              {count === 1
                ? "its 1 application, with the CV"
                : `all ${count} of its applications, with their CVs`}
            </strong>
            . Anyone who hasn&apos;t applied for another of your jobs is removed
            from your candidates too. They won&apos;t be told, and you
            can&apos;t undo it.
          </p>
        )}
        {vacancy.status === "published" && (
          <p className={styles.note}>
            Its public page will stop working. To stop taking applications but
            keep everything, go back and close the vacancy instead.
          </p>
        )}
        <form
          action={deleteVacancy.bind(null, vacancy.id)}
          className={`${button.group} ${styles.actions}`}
        >
          <SubmitButton variant="danger">Yes, delete vacancy</SubmitButton>
          <Link href={`/vacancies/${vacancy.id}`} className={button.secondary}>
            Cancel
          </Link>
        </form>
      </section>
    </>
  );
}
