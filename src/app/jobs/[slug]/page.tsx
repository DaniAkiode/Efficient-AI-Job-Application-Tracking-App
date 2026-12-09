import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackButton } from "@/components/back-button";
import { formatDate, jobTypes } from "@/lib/vacancy";
import { getPublicVacancy } from "@/lib/vacancy-data";
import { ApplicationForm } from "./application-form";
import styles from "./page.module.css";

type Props = PageProps<"/jobs/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getPublicVacancy((await params).slug);
  if (!job) return { title: "Job not found" };

  return {
    title: `${job.title} at ${job.company.name}`,
    description: `${job.title}, ${job.location}. ${jobTypes[job.job_type]}.`,
  };
}

export default function JobPage({ params }: Props) {
  return (
    <main className={styles.page}>
      <BackButton />
      <Suspense fallback={<p>Loading job…</p>}>
        <Job params={params} />
      </Suspense>
    </main>
  );
}

async function Job({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const job = await getPublicVacancy(slug);
  if (!job) notFound();

  if (job.status === "closed") {
    return (
      <>
        <p className={styles.company}>{job.company.name}</p>
        <h1>{job.title}</h1>
        <p className={styles.closed}>
          This job has closed and is no longer taking applications.
        </p>
      </>
    );
  }

  return (
    <>
      <p className={styles.company}>{job.company.name}</p>
      <h1>{job.title}</h1>
      <dl className={styles.facts}>
        <div>
          <dt>Location</dt>
          <dd>{job.location}</dd>
        </div>
        <div>
          <dt>Job type</dt>
          <dd>{jobTypes[job.job_type]}</dd>
        </div>
        {job.salary && (
          <div>
            <dt>Salary</dt>
            <dd>{job.salary}</dd>
          </div>
        )}
        <div>
          <dt>Posted</dt>
          <dd>{formatDate(job.published_at)}</dd>
        </div>
      </dl>
      <p className={styles.description}>{job.description}</p>
      <ApplicationForm slug={slug} companyName={job.company.name} />
    </>
  );
}
