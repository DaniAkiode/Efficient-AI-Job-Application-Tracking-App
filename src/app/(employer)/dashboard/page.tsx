import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import button from "@/components/button.module.css";
import { Initials } from "@/components/initials";
import { StageBadge } from "@/components/stage-badge";
import stageStyles from "@/components/stage.module.css";
import { sources } from "@/lib/application";
import { getDashboard, type Dashboard } from "@/lib/dashboard-data";
import { stages, type Stage } from "@/lib/pipeline";
import { formatDate, jobTypes } from "@/lib/vacancy";
import styles from "../pages.module.css";
import dashboard from "./dashboard.module.css";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <>
          <Heading>Dashboard</Heading>
          <p className={styles.muted}>Loading dashboard…</p>
        </>
      }
    >
      <Content />
    </Suspense>
  );
}

function Heading({
  eyebrow,
  children,
}: {
  eyebrow?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.heading}>
      <div className={dashboard.headline}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h1>{children}</h1>
      </div>
      <Link href="/vacancies/new" className={button.primary}>
        New vacancy
      </Link>
    </div>
  );
}

/** The first thing an employer needs to know: whether anyone needs a reply. */
function describeWaiting(count: number) {
  if (count === 0) return "Nobody is waiting to hear from you";
  if (count === 1) return "1 person is waiting to hear from you";
  return `${count} people are waiting to hear from you`;
}

async function Content() {
  const data = await getDashboard();

  // A new employer only needs to know what to do first.
  if (data.totalApplications === 0) {
    return (
      <>
        <Heading>Dashboard</Heading>
        <GettingStarted data={data} />
        {data.vacancies.length > 0 && (
          <OpenVacancies vacancies={data.vacancies} />
        )}
      </>
    );
  }

  return (
    <>
      <Heading eyebrow="Dashboard">
        {describeWaiting(data.stageTotals.applied)}
      </Heading>
      <StageTotals totals={data.stageTotals} />
      <div className={dashboard.columns}>
        <OpenVacancies vacancies={data.vacancies} />
        <RecentApplications recent={data.recent} />
      </div>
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

const stageList = Object.keys(stages) as Stage[];

/** A block for each stage, as tall as its share of the candidates. */
function StageTotals({ totals }: { totals: Record<Stage, number> }) {
  const most = Math.max(...Object.values(totals));

  return (
    <section className={`${styles.card} ${dashboard.totals}`}>
      <ul className={dashboard.blocks}>
        {stageList.map((stage, index) => (
          <li key={stage}>
            <span
              className={`${dashboard.block} ${stageStyles[stage]}`}
              style={
                {
                  "--share": totals[stage] / most,
                  "--delay": `${index * 0.08}s`,
                } as React.CSSProperties
              }
            >
              {totals[stage]}
            </span>{" "}
            <span className={dashboard.label}>{stages[stage]}</span>
          </li>
        ))}
      </ul>
      <h2 className={dashboard.caption}>
        Candidates at each stage, across all your vacancies
      </h2>
    </section>
  );
}

function OpenVacancies({ vacancies }: { vacancies: Dashboard["vacancies"] }) {
  const open = vacancies.filter((vacancy) => vacancy.status === "published");

  return (
    <section>
      <div className={dashboard.top}>
        <h2>Open vacancies</h2>
        <Link href="/vacancies" className={styles.link}>
          All vacancies
        </Link>
      </div>
      {open.length === 0 ? (
        <p className={styles.muted}>
          None of your vacancies are taking applications. Publish one to start.
        </p>
      ) : (
        <ul className={styles.list}>
          {open.map((vacancy) => (
            <li key={vacancy.id}>
              <Link
                href={`/vacancies/${vacancy.id}/pipeline`}
                className={dashboard.vacancy}
              >
                <div className={dashboard.summary}>
                  <div>
                    <h3>{vacancy.title}</h3>
                    <p className={styles.muted}>
                      {vacancy.location} · {jobTypes[vacancy.job_type]}
                    </p>
                  </div>
                  <p className={dashboard.figures}>
                    <strong>
                      {vacancy.candidates === 1
                        ? "1 candidate"
                        : `${vacancy.candidates} candidates`}
                    </strong>
                    <br />
                    <span className={styles.muted}>
                      {vacancy.byStage.applied} in Applied
                    </span>
                  </p>
                </div>
                <div aria-hidden="true" className={dashboard.spread}>
                  {stageList
                    .filter((stage) => vacancy.byStage[stage] > 0)
                    .map((stage) => (
                      <span
                        key={stage}
                        className={stageStyles[stage]}
                        style={{ flexGrow: vacancy.byStage[stage] }}
                      />
                    ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function RecentApplications({ recent }: { recent: Dashboard["recent"] }) {
  return (
    <section>
      <div className={dashboard.top}>
        <h2>Recent applications</h2>
        <Link href="/candidates" className={styles.link}>
          All candidates
        </Link>
      </div>
      <ul className={dashboard.recent}>
        {recent.map((application) => (
          <li key={application.id}>
            <Initials name={application.name} />
            <div>
              <h3>
                <Link href={`/candidates/${application.applicant_id}`}>
                  {application.name}
                </Link>
              </h3>
              <p className={styles.muted}>
                {application.vacancy.title} · {sources[application.source]}{" "}
                {formatDate(application.created_at)}
              </p>
            </div>
            <StageBadge stage={application.stage} />
          </li>
        ))}
      </ul>
    </section>
  );
}
