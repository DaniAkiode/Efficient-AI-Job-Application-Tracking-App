import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { StatusBadge } from "@/components/status-badge";
import { jobTypes } from "@/lib/vacancy";
import { listVacancies } from "@/lib/vacancy-data";
import styles from "./vacancies.module.css";

export const metadata: Metadata = { title: "Vacancies" };

export default function VacanciesPage() {
  return (
    <>
      <div className={styles.heading}>
        <h1>Vacancies</h1>
        <Link href="/vacancies/new" className={button.primary}>
          New vacancy
        </Link>
      </div>
      <Suspense fallback={<p className={styles.muted}>Loading vacancies…</p>}>
        <VacancyList />
      </Suspense>
    </>
  );
}

async function VacancyList() {
  const vacancies = await listVacancies();

  if (vacancies.length === 0) {
    return (
      <div className={styles.card}>
        <h2>No vacancies yet</h2>
        <p className={styles.muted}>
          Create your first one. Nobody else will see it until you publish it.
        </p>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {vacancies.map((vacancy) => (
        <li key={vacancy.id}>
          <Link href={`/vacancies/${vacancy.id}`} className={styles.row}>
            <div>
              <h2>{vacancy.title}</h2>
              <p className={styles.muted}>
                {vacancy.location} · {jobTypes[vacancy.job_type]}
              </p>
            </div>
            <StatusBadge status={vacancy.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
