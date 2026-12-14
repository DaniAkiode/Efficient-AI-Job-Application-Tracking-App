import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { listApplications } from "@/lib/application-data";
import { areEmailsOn } from "@/lib/email";
import { jobTypes } from "@/lib/vacancy";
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
    <Suspense fallback={<p className={styles.muted}>Loading pipeline…</p>}>
      <Pipeline params={params} />
    </Suspense>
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
          <p className={styles.eyebrow}>
            Pipeline · {vacancy.location} · {jobTypes[vacancy.job_type]}
          </p>
          <h1>{vacancy.title}</h1>
        </div>
        <div className={button.group}>
          <Link href={`/vacancies/${vacancy.id}`} className={button.secondary}>
            Job details
          </Link>
          <Link
            href={`/vacancies/${vacancy.id}/add-candidate`}
            className={button.primary}
          >
            Add candidate
          </Link>
        </div>
      </div>
      <p className={styles.intro}>
        {applications.length === 0
          ? "Nobody has applied yet. Candidates appear under Applied when they apply or when you add them."
          : "Drag a candidate to another column, or use their Move button."}
        {emailsOn &&
          " We'll ask you to confirm each move, and tell you if it sends them an email."}
      </p>
      <Board applications={applications} emailsOn={emailsOn} />
    </>
  );
}
