import Link from "next/link";
import button from "@/components/button.module.css";
import styles from "./page.module.css";

const features = [
  {
    title: "Post your jobs",
    text: "Give every vacancy its own page, with a link you can share anywhere.",
  },
  {
    title: "Collect applications",
    text: "Candidates apply and send their CV in minutes, with no account needed.",
  },
  {
    title: "Track every candidate",
    text: "See who has applied, who to interview and who is ready for an offer.",
  },
];

export default function Home() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.logo}>HireFlow</p>
        <Link href="/login" className={styles.login}>
          Log in
        </Link>
      </header>

      <main>
        <section className={styles.intro}>
          <h1>Simple hiring for small businesses</h1>
          <p>
            Post jobs, collect applications and track every candidate in one
            place, so good people don&apos;t get missed.
          </p>
          <div className={`${button.group} ${styles.start}`}>
            <Link href="/signup" className={button.primary}>
              Sign up free
            </Link>
            <Link href="/login" className={button.secondary}>
              Log in
            </Link>
          </div>
        </section>

        <ul className={styles.features}>
          {features.map((feature) => (
            <li key={feature.title}>
              <h2>{feature.title}</h2>
              <p>{feature.text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
