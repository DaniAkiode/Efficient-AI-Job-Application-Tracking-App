import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { FlowLines } from "@/components/flow-lines";
import { getPublicVacancy } from "@/lib/vacancy-data";
import styles from "../page.module.css";

type Props = PageProps<"/jobs/[slug]/applied">;

export const metadata: Metadata = { title: "Application sent – HireFlow" };

export default function AppliedPage({ params }: Props) {
  return (
    <main className={styles.page}>
      <FlowLines className={styles.lines} />
      <Suspense fallback={<p>Loading…</p>}>
        <Confirmation params={params} />
      </Suspense>
    </main>
  );
}

async function Confirmation({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const job = await getPublicVacancy(slug);
  if (!job) notFound();

  return (
    <>
      <p className={styles.company}>Application sent</p>
      <h1>Thank you for applying</h1>
      <p className={styles.confirmation}>
        {job.company.name} has your application for {job.title}. If you&apos;d
        already applied for this job, they&apos;ll use the first one you sent.
      </p>
      <Link href={`/jobs/${slug}`} replace className={button.secondary}>
        Back to the job
      </Link>
    </>
  );
}
