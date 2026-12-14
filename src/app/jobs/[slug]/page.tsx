import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackButton } from "@/components/back-button";
import { FlowLines } from "@/components/flow-lines";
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
      <FlowLines className={styles.lines} />
      <BackButton />
      <Suspense fallback={<p>Loading job…</p>}>
        <Job params={params} />
      </Suspense>
    </main>
  );
}

/** Fits long job titles on the page by making them smaller. */
function Title({ children }: { children: string }) {
  return (
    <h1 className={children.length > 22 ? styles.longTitle : styles.title}>
      {children}
    </h1>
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
        <Title>{job.title}</Title>
        <p className={styles.closed}>
          This job has closed and is no longer taking applications.
        </p>
      </>
    );
  }

  const facts = {
    Location: job.location,
    "Job type": jobTypes[job.job_type],
    Salary: job.salary,
    Posted: formatDate(job.published_at),
  };

  return (
    <>
      <p className={styles.company}>{job.company.name} is hiring</p>
      <Title>{job.title}</Title>
      <div className={styles.columns}>
        <div>
          <dl className={styles.facts}>
            {Object.entries(facts).map(
              ([name, fact]) =>
                fact && (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{fact}</dd>
                  </div>
                ),
            )}
          </dl>
          <p className={styles.description}>{job.description}</p>
        </div>
        <ApplicationForm slug={slug} companyName={job.company.name} />
      </div>
    </>
  );
}
