import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Initials } from "@/components/initials";
import { listCandidates } from "@/lib/candidate-data";
import { formatDate } from "@/lib/vacancy";
import styles from "../pages.module.css";

export const metadata: Metadata = { title: "Candidates" };

export default function CandidatesPage() {
  return (
    <>
      <div className={styles.heading}>
        <h1>Candidates</h1>
      </div>
      <Suspense fallback={<p className={styles.muted}>Loading candidates…</p>}>
        <CandidateList />
      </Suspense>
    </>
  );
}

async function CandidateList() {
  const candidates = await listCandidates();

  if (candidates.length === 0) {
    return (
      <div className={styles.card}>
        <h2>No candidates yet</h2>
        <p className={styles.muted}>
          People appear here when they apply for a job, or when you add them to
          a vacancy.
        </p>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {candidates.map((candidate) => (
        <li key={candidate.id}>
          <Link href={`/candidates/${candidate.id}`} className={styles.row}>
            <div className={styles.person}>
              <Initials name={candidate.name} />
              <div>
                <h2>{candidate.name}</h2>
                <p className={styles.muted}>{candidate.email}</p>
              </div>
            </div>
            <p className={styles.muted}>
              {candidate.applicationCount === 1
                ? "1 application"
                : `${candidate.applicationCount} applications`}
              <br />
              Latest {formatDate(candidate.lastApplied)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
