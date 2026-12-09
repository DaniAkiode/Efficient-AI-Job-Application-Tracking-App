import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { StageBadge } from "@/components/stage-badge";
import { sources } from "@/lib/application";
import { getDashboard, type Dashboard } from "@/lib/dashboard-data";
import { stages, type Stage } from "@/lib/pipeline";
import { formatDate, jobTypes } from "@/lib/vacancy";
import styles from "../pages.module.css";
import dashboard from "./dashboard.module.css";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <div className={styles.heading}>
        <h1>Dashboard</h1>
        <Link href="/vacancies/new" className={button.primary}>
          New vacancy
        </Link>
      </div>
      <Suspense fallback={<p className={styles.muted}>Loading dashboard…</p>}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  const data = await getDashboard();

  // A new employer only needs to know what to do first.
  if (data.vacancies.length === 0) return <GettingStarted data={data} />;

  return (
    <>
      {data.totalApplications === 0 && <GettingStarted data={data} />}
      <StageTotals totals={data.stageTotals} />
      <OpenVacancies vacancies={data.vacancies} />
      {data.recent.length > 0 && <RecentApplications recent={data.recent} />}
    </>
  );
}

/** Three steps to a first application, shown until it arrives. */
function GettingStarted({ data }: { data: Dashboard }) {
  const draft = data.vacancies.find((vacancy) => vacancy.status === "draft");
  const live = data.vacancies.find((vacancy) => vacancy.status === "published");

  const steps = [
    {
      title: "Create a vacancy",
      done: data.vacancies.length > 0,
      text: "Add the job title, location and a description. Nobody else sees it yet.",
      action: (
        <Link href="/vacancies/new" className={button.primary}>
          Create a vacancy
        </Link>
      ),
    },
    {
      title: "Publish it",
      done: data.vacancies.some((vacancy) => vacancy.status !== "draft"),
      text: "Publishing gives the job its own page, where people can apply with their CV.",
      action: draft && (
        <Link href={`/vacancies/${draft.id}`} className={button.primary}>
          Publish {draft.title}
        </Link>
      ),
    },
    {
      title: "Share the link",
      done: data.totalApplications > 0,
      text: "Post the job page's link on your website, social media or job boards. Applications appear here.",
      action: live && (
        <Link href={`/jobs/${live.slug}`} className={styles.link}>
          /jobs/{live.slug}
        </Link>
      ),
    },
  ];
  const current = steps.findIndex((step) => !step.done);

  return (
    <section className={styles.card}>
      <h2>
        {data.vacancies.length === 0
          ? "Welcome to HireFlow"
          : "Get your first application"}
      </h2>
      <p className={styles.muted}>
        Three steps to your first application. It takes a few minutes.
      </p>
      <ol className={dashboard.steps}>
        {steps.map((step, index) => (
          <li
            key={step.title}
            className={step.done ? dashboard.done : undefined}
            aria-current={index === current ? "step" : undefined}
          >
            <h3>
              {step.title}
              <span className={dashboard.state}>
                {step.done ? "Done" : index === current ? "Next" : "To do"}
              </span>
            </h3>
            {index === current && (
              <>
                <p className={styles.muted}>{step.text}</p>
                {step.action && <div className={styles.actions}>{step.action}</div>}
              </>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function StageTotals({ totals }: { totals: Record<Stage, number> }) {
  return (
    <section className={styles.card}>
      <h2>Candidates at each stage</h2>
      <p className={styles.muted}>Across all your vacancies.</p>
      <ul className={dashboard.tiles}>
        {(Object.keys(stages) as Stage[]).map((stage) => (
          <li key={stage} className={dashboard[stage]}>
            <span className={dashboard.number}>{totals[stage]}</span>{" "}
            <span className={dashboard.label}>{stages[stage]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function OpenVacancies({ vacancies }: { vacancies: Dashboard["vacancies"] }) {
  const open = vacancies.filter((vacancy) => vacancy.status === "published");

  return (
    <section className={styles.card}>
      <div className={dashboard.top}>
        <h2>Open vacancies ({open.length})</h2>
        <Link href="/vacancies" className={styles.link}>
          All vacancies
        </Link>
      </div>
      {open.length === 0 ? (
        <p className={styles.muted}>
          None of your vacancies are taking applications. Publish one to start.
        </p>
      ) : (
        <ul className={styles.history}>
          {open.map((vacancy) => (
            <li key={vacancy.id}>
              <div>
                <h3>
                  <Link
                    href={`/vacancies/${vacancy.id}/pipeline`}
                    className={styles.link}
                  >
                    {vacancy.title}
                  </Link>
                </h3>
                <p className={styles.muted}>
                  {vacancy.location} · {jobTypes[vacancy.job_type]}
                </p>
              </div>
              <p className={`${styles.muted} ${dashboard.figures}`}>
                {vacancy.candidates === 1
                  ? "1 candidate"
                  : `${vacancy.candidates} candidates`}
                <br />
                {vacancy.inApplied} in Applied
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RecentApplications({ recent }: { recent: Dashboard["recent"] }) {
  return (
    <section className={styles.card}>
      <div className={dashboard.top}>
        <h2>Recent applications</h2>
        <Link href="/candidates" className={styles.link}>
          All candidates
        </Link>
      </div>
      <ul className={styles.history}>
        {recent.map((application) => (
          <li key={application.id}>
            <div>
              <div className={styles.title}>
                <h3>
                  <Link
                    href={`/candidates/${application.applicant_id}`}
                    className={styles.link}
                  >
                    {application.name}
                  </Link>
                </h3>
                <StageBadge stage={application.stage} />
              </div>
              <p className={styles.muted}>
                For {application.vacancy.title} ·{" "}
                {sources[application.source]}{" "}
                {formatDate(application.created_at)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
