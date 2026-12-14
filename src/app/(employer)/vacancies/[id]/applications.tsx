import Link from "next/link";
import button from "@/components/button.module.css";
import { CvLink } from "@/components/cv-link";
import { Initials } from "@/components/initials";
import { StageBadge } from "@/components/stage-badge";
import { sources } from "@/lib/application";
import { listApplications } from "@/lib/application-data";
import { getEmailLink } from "@/lib/form";
import { formatDate } from "@/lib/vacancy";
import styles from "./applications.module.css";

export async function Applications({ vacancyId }: { vacancyId: string }) {
  const applications = await listApplications(vacancyId);

  return (
    <>
      <div className={styles.top}>
        <h2>Applications ({applications.length})</h2>
        <div className={button.group}>
          <Link
            href={`/vacancies/${vacancyId}/pipeline`}
            className={button.primary}
          >
            Open pipeline
          </Link>
          <Link
            href={`/vacancies/${vacancyId}/add-candidate`}
            className={button.secondary}
          >
            Add candidate
          </Link>
        </div>
      </div>
      {applications.length === 0 ? (
        <p className={styles.muted}>Nobody has applied yet.</p>
      ) : (
        <ul className={styles.list}>
          {applications.map((application) => (
            <li key={application.id}>
              <div className={styles.person}>
                <Initials name={application.name} />
                <div>
                  <div className={styles.name}>
                    <h3>
                      <Link href={`/candidates/${application.applicant_id}`}>
                        {application.name}
                      </Link>
                    </h3>
                    <StageBadge stage={application.stage} />
                  </div>
                  <p className={styles.contact}>
                    <a href={getEmailLink(application.email)}>
                      {application.email}
                    </a>
                    {application.phone && <span>{application.phone}</span>}
                  </p>
                  <p className={styles.muted}>
                    {sources[application.source]}{" "}
                    {formatDate(application.created_at)}
                  </p>
                </div>
              </div>
              <CvLink
                applicationId={application.id}
                name={application.name}
                fileName={application.cv_name}
                type={application.cv_type}
                className={styles.cv}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
