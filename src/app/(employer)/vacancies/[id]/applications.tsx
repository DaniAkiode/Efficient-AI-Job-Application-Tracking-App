import type { Application } from "@/lib/application";
import { listApplications } from "@/lib/application-data";
import { formatDate } from "@/lib/vacancy";
import styles from "./applications.module.css";

export async function Applications({ vacancyId }: { vacancyId: string }) {
  const applications = await listApplications(vacancyId);

  return (
    <>
      <h2 className={styles.heading}>Applications ({applications.length})</h2>
      {applications.length === 0 ? (
        <p className={styles.muted}>Nobody has applied yet.</p>
      ) : (
        <ul className={styles.list}>
          {applications.map((application) => (
            <li key={application.id}>
              <div>
                <h3>{application.name}</h3>
                <p className={styles.contact}>
                  <a href={`mailto:${application.email}`}>
                    {application.email}
                  </a>
                  {application.phone && <span>{application.phone}</span>}
                </p>
                <p className={styles.muted}>
                  Applied {formatDate(application.created_at)}
                </p>
              </div>
              <CvLink application={application} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function CvLink({ application }: { application: Application }) {
  const { id, name, cv_name, cv_type } = application;
  // Browsers can't show Word files, so a new tab would be left blank.
  const opensInBrowser = cv_type === "pdf";
  const label = opensInBrowser ? "Open CV" : "Download CV";

  return (
    <a
      href={`/applications/${id}/cv`}
      target={opensInBrowser ? "_blank" : undefined}
      title={cv_name}
      aria-label={`${label} for ${name}`}
      className={styles.cv}
    >
      {label}
    </a>
  );
}
