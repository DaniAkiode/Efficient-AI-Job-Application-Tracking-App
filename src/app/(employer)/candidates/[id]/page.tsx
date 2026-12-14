import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { CvLink } from "@/components/cv-link";
import { getInitials } from "@/components/initials";
import { Pass } from "@/components/pass";
import { StageBadge } from "@/components/stage-badge";
import stageStyles from "@/components/stage.module.css";
import { Tilt } from "@/components/tilt";
import { sources } from "@/lib/application";
import { getCandidate } from "@/lib/candidate-data";
import { getEmailLink } from "@/lib/form";
import { stages } from "@/lib/pipeline";
import { formatDate, formatDateTime } from "@/lib/vacancy";
import styles from "../../pages.module.css";
import profile from "./profile.module.css";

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
    <div className={profile.columns}>
      <div className={profile.person}>
        <Tilt>
          <Pass
            strap
            top={
              <span aria-hidden="true" className={profile.initials}>
                {getInitials(name)}
              </span>
            }
          >
            <h1 className={profile.name}>{name}</h1>
            <dl className={profile.details}>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={getEmailLink(email)}>{email}</a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{phone ?? "Not given"}</dd>
              </div>
            </dl>
          </Pass>
        </Tilt>
      </div>

      <div className={profile.history}>
        <h2>
          {applications.length === 1
            ? "1 application"
            : `${applications.length} applications`}
        </h2>
        {applications.map((application) => (
          <article
            key={application.id}
            className={`${profile.application} ${stageStyles[application.stage]}`}
          >
            <header>
              <h3>
                <Link href={`/vacancies/${application.vacancy.id}`}>
                  {application.vacancy.title}
                </Link>
              </h3>
              <p>{stages[application.stage]}</p>
            </header>
            <div className={profile.body}>
              <p>
                {sources[application.source]}{" "}
                {formatDate(application.created_at)}
                {application.name !== name && ` as ${application.name}`}
              </p>
              {application.stage_changes.length > 0 && (
                <ol className={profile.moves}>
                  {application.stage_changes.map((change) => (
                    <li key={change.created_at}>
                      <span className={profile.hidden}>Moved from </span>
                      <StageBadge stage={change.from_stage} />
                      <span className={profile.hidden}> to </span>
                      <span aria-hidden="true">→</span>
                      <StageBadge stage={change.to_stage} />
                      <span className={styles.muted}>
                        <span className={profile.hidden}> on </span>
                        {formatDateTime(change.created_at)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              <CvLink
                applicationId={application.id}
                name={name}
                fileName={application.cv_name}
                type={application.cv_type}
                className={button.secondary}
              />
            </div>
          </article>
        ))}

        <section className={styles.delete}>
          <div>
            <h2>Delete this candidate</h2>
            <p className={styles.muted}>
              Permanently removes their details, applications and CVs from
              HireFlow. Use this if they ask you to delete their data.
            </p>
          </div>
          <Link href={`/candidates/${id}/delete`} className={button.danger}>
            Delete candidate
          </Link>
        </section>
      </div>
    </div>
  );
}
