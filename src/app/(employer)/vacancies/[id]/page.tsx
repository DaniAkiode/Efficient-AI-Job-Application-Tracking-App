import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { StatusBadge } from "@/components/status-badge";
import { SubmitButton } from "@/components/submit-button";
import { jobTypes, type Vacancy } from "@/lib/vacancy";
import { getVacancy } from "@/lib/vacancy-data";
import { closeVacancy, publishVacancy } from "../actions";
import { Applications } from "./applications";
import styles from "../../pages.module.css";

type Props = PageProps<"/vacancies/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const vacancy = await getVacancy((await params).id);
  return { title: vacancy?.title ?? "Vacancy not found" };
}

export default function VacancyPage({ params }: Props) {
  return (
    <Suspense fallback={<p className={styles.muted}>Loading vacancy…</p>}>
      <VacancyContent params={params} />
    </Suspense>
  );
}

async function VacancyContent({ params }: Pick<Props, "params">) {
  const vacancy = await getVacancy((await params).id);
  if (!vacancy) notFound();

  return (
    <>
      <div className={styles.heading}>
        <h1>{vacancy.title}</h1>
        <StatusBadge status={vacancy.status} />
      </div>

      <section className={styles.card}>
        <PublishingControls vacancy={vacancy} />
      </section>

      {vacancy.status !== "draft" && (
        <section className={styles.card}>
          <Suspense
            fallback={<p className={styles.muted}>Loading applications…</p>}
          >
            <Applications vacancyId={vacancy.id} />
          </Suspense>
        </section>
      )}

      <section className={styles.card}>
        <h2>Job details</h2>
        <p className={styles.facts}>
          {[vacancy.location, jobTypes[vacancy.job_type], vacancy.salary]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p className={styles.description}>{vacancy.description}</p>
        <div className={styles.actions}>
          <Link
            href={`/vacancies/${vacancy.id}/edit`}
            className={button.secondary}
          >
            Edit details
          </Link>
        </div>
      </section>

      <section className={styles.delete}>
        <div>
          <h2>Delete this vacancy</h2>
          <p className={styles.muted}>
            Permanently removes the vacancy, its applications and their CVs from
            HireFlow.
          </p>
        </div>
        <Link
          href={`/vacancies/${vacancy.id}/delete`}
          className={button.danger}
        >
          Delete vacancy
        </Link>
      </section>
    </>
  );
}

function PublishingControls({ vacancy }: { vacancy: Vacancy }) {
  const publish = publishVacancy.bind(null, vacancy.id);
  const close = closeVacancy.bind(null, vacancy.id);
  const publicPage = `/jobs/${vacancy.slug}`;

  if (vacancy.status === "draft") {
    return (
      <>
        <h2>Ready to share it?</h2>
        <p className={styles.muted}>
          Publishing gives this vacancy a page that anyone with the link can
          see.
        </p>
        <form action={publish} className={styles.actions}>
          <SubmitButton>Publish</SubmitButton>
        </form>
      </>
    );
  }

  if (vacancy.status === "published") {
    return (
      <>
        <h2>This vacancy is open</h2>
        <p>
          Public page:{" "}
          <Link href={publicPage} className={styles.link}>
            {publicPage}
          </Link>
        </p>
        <form action={close} className={styles.actions}>
          <SubmitButton variant="secondary">Close vacancy</SubmitButton>
        </form>
      </>
    );
  }

  return (
    <>
      <h2>This vacancy is closed</h2>
      <p>
        Its{" "}
        <Link href={publicPage} className={styles.link}>
          public page
        </Link>{" "}
        says the job has closed. You can reopen it at the same address.
      </p>
      <form action={publish} className={styles.actions}>
        <SubmitButton variant="secondary">Reopen vacancy</SubmitButton>
      </form>
    </>
  );
}
