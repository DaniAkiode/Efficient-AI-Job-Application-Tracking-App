import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { CvLink } from "@/components/cv-link";
import { StageBadge } from "@/components/stage-badge";
import { sources } from "@/lib/application";
import { getCandidate } from "@/lib/candidate-data";
import { stages } from "@/lib/pipeline";
import { formatDate, formatDateTime } from "@/lib/vacancy";
import styles from "../../pages.module.css";

type Props = PageProps<"/candidates/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const candidate = await getCandidate((await params).id);
  return { title: candidate?.name ?? "Candidate not found" };
}

export default function CandidatePage({ params }: Props) {
  return (
    <Suspense fallback={<p className={styles.muted}>Loading candidate…</p>}>
      <Profile params={params} />
    </Suspense>
  );
}

async function Profile({ params }: Pick<Props, "params">) {
  const candidate = await getCandidate((await params).id);
  if (!candidate) notFound();

  const { id, name, email, phone, applications } = candidate;

  return (
    <>
      <div className={styles.heading}>
        <h1>{name}</h1>
      </div>

      <section className={styles.card}>
        <h2>Contact details</h2>
        <dl className={styles.details}>
          <div>
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${email}`} className={styles.link}>
                {email}
              </a>
            </dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{phone ?? "Not given"}</dd>
          </div>
        </dl>
      </section>

      <section className={styles.card}>
        <h2>Applications ({applications.length})</h2>
        <ul className={styles.history}>
          {applications.map((application) => (
            <li key={application.id}>
              <div>
                <div className={styles.title}>
                  <h3>
                    <Link
                      href={`/vacancies/${application.vacancy.id}`}
                      className={styles.link}
                    >
                      {application.vacancy.title}
                    </Link>
                  </h3>
                  <StageBadge stage={application.stage} />
                </div>
                <ol className={styles.moves}>
                  <li>
                    {sources[application.source]}{" "}
                    {formatDate(application.created_at)}
                    {application.name !== name && ` as ${application.name}`}
                  </li>
                  {application.stage_changes.map((change) => (
                    <li key={change.created_at}>
                      Moved from {stages[change.from_stage]} to{" "}
                      {stages[change.to_stage]} on{" "}
                      {formatDateTime(change.created_at)}
                    </li>
                  ))}
                </ol>
              </div>
              <CvLink
                applicationId={application.id}
                name={name}
                fileName={application.cv_name}
                type={application.cv_type}
                className={styles.link}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.card}>
        <h2>Delete this candidate</h2>
        <p className={styles.muted}>
          Permanently removes their details, applications and CVs from HireFlow.
          Use this if they ask you to delete their data.
        </p>
        <div className={styles.actions}>
          <Link href={`/candidates/${id}/delete`} className={button.danger}>
            Delete candidate
          </Link>
        </div>
      </section>
    </>
  );
}
