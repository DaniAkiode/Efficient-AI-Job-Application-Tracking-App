import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { listApplications } from "@/lib/application-data";
import { areEmailsOn } from "@/lib/email";
import { getVacancy } from "@/lib/vacancy-data";
import styles from "../../../pages.module.css";
import { Board } from "./board";

type Props = PageProps<"/vacancies/[id]/pipeline">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vacancy = await getVacancy((await params).id);
  return { title: vacancy ? `Pipeline: ${vacancy.title}` : "Vacancy not found" };
}

export default function PipelinePage({ params }: Props) {
  return (
    // The board needs more room than other pages.
    <div data-wide-page>
      <Suspense fallback={<p className={styles.muted}>Loading pipeline…</p>}>
        <Pipeline params={params} />
      </Suspense>
    </div>
  );
}

async function Pipeline({ params }: Pick<Props, "params">) {
  const vacancy = await getVacancy((await params).id);
  if (!vacancy || vacancy.status === "draft") notFound();

  const applications = await listApplications(vacancy.id);
  const emailsOn = areEmailsOn();

  return (
    <>
      <div className={styles.heading}>
        <div>
          <h1>Pipeline</h1>
          <p className={styles.muted}>
            For{" "}
            <Link href={`/vacancies/${vacancy.id}`} className={styles.link}>
              {vacancy.title}
            </Link>
          </p>
        </div>
        <Link
          href={`/vacancies/${vacancy.id}/add-candidate`}
          className={button.secondary}
        >
          Add candidate
        </Link>
      </div>
      <p className={styles.intro}>
        {applications.length === 0
          ? "Nobody has applied yet. Candidates appear under Applied when they apply or when you add them."
          : "Drag a candidate to another column, or use their Move button."}
        {emailsOn &&
          " We email candidates when they move forward, and ask you before sending a rejection."}
      </p>
      <Board applications={applications} emailsOn={emailsOn} />
    </>
  );
}
