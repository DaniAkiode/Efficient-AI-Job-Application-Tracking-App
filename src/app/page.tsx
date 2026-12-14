import Link from "next/link";
import button from "@/components/button.module.css";
import { FlowLines } from "@/components/flow-lines";
import { getInitials } from "@/components/initials";
import { Pass } from "@/components/pass";
import { SiteHeader } from "@/components/site-header";
import stageStyles from "@/components/stage.module.css";
import { Tilt } from "@/components/tilt";
import { stages, type Stage } from "@/lib/pipeline";
import styles from "./page.module.css";

/** Made-up candidates, hanging at different heights. */
const passes: { name: string; stage: Stage; strap: string }[] = [
  { name: "Jade Morris", stage: "interview", strap: "15rem" },
  { name: "Luca Romano", stage: "offer", strap: "22rem" },
  { name: "Sam Byrne", stage: "hired", strap: "12rem" },
];

const steps: Stage[] = ["applied", "screening", "interview", "offer", "hired"];

const features = [
  {
    title: "Post your jobs",
    text: "Give every vacancy its own page, with a link you can share anywhere.",
    example: (
      <div className={styles.example}>
        <strong>Bar Manager</strong>
        <p>/jobs/bar-manager-k3x9w2pf</p>
      </div>
    ),
  },
  {
    title: "Collect applications",
    text: "Candidates apply and send their CV in minutes, with no account needed.",
    example: (
      <div className={styles.example}>
        <strong>priya-shah-cv.pdf</strong>
        <p>Applied online 12 December</p>
      </div>
    ),
  },
  {
    title: "Track every candidate",
    text: "See who has applied, who to interview and who is ready for an offer.",
    example: (
      <div className={styles.steps}>
        {steps.map((stage) => (
          <span key={stage} className={stageStyles[stage]} />
        ))}
      </div>
    ),
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <FlowLines className={styles.lines} />
      <div className={styles.header}>
        <SiteHeader>
          <Link href="/login">Log in</Link>
        </SiteHeader>
      </div>

      <main className={styles.main}>
        <section className={styles.intro}>
          <div className={styles.words}>
            <h1>
              Good people <em>don&apos;t get missed</em> here
            </h1>
            <p>
              Simple hiring for small businesses. Post jobs, collect
              applications and track every candidate in one place.
            </p>
            <Link href="/signup" className={button.primary}>
              Sign up free
            </Link>
          </div>

          <div aria-hidden="true" className={styles.passes}>
            <Tilt>
              <div className={styles.row}>
                {passes.map(({ name, stage, strap }, index) => (
                  <div
                    key={name}
                    className={`${styles.candidate} ${stageStyles[stage]}`}
                    style={
                      {
                        "--strap-length": strap,
                        "--delay": `${index * -2}s`,
                      } as React.CSSProperties
                    }
                  >
                    <Pass
                      strap
                      top={
                        <span className={styles.initials}>
                          {getInitials(name)}
                        </span>
                      }
                    >
                      <strong>{name}</strong>
                      <p>{stages[stage]}</p>
                    </Pass>
                  </div>
                ))}
              </div>
            </Tilt>
          </div>
        </section>

        <ul className={styles.features}>
          {features.map((feature) => (
            <li key={feature.title}>
              <div>
                <h2>{feature.title}</h2>
                <p>{feature.text}</p>
              </div>
              <div aria-hidden="true">{feature.example}</div>
            </li>
          ))}
        </ul>

        <section className={styles.ending}>
          <h2>Put your first job up today</h2>
          <Link href="/signup" className={button.primary}>
            Sign up free
          </Link>
        </section>
      </main>
    </div>
  );
}
