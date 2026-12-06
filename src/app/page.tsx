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
      </header>

      <main>
        <section className={styles.intro}>
          <h1>Simple hiring for small businesses</h1>
          <p>
            Post jobs, collect applications and track every candidate in one
            place, so good people don&apos;t get missed.
          </p>
          <p className={styles.status}>Coming soon</p>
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
