import type { Metadata } from "next";
import { Suspense } from "react";
import { DisplaySettings } from "@/components/display-settings";
import { FlowLines } from "@/components/flow-lines";
import { Logo } from "@/components/logo";
import { getCurrentCompany } from "@/lib/company";
import { listVacanciesWithCounts } from "@/lib/dashboard-data";
import { logOut } from "../(auth)/actions";
import styles from "./layout.module.css";
import { NavLink } from "./nav-link";

export const metadata: Metadata = {
  title: { template: "%s – HireFlow", default: "HireFlow" },
};

export default function EmployerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={styles.layout}>
      <a href="#page" className={styles.skip}>
        Skip to the page
      </a>
      <header className={styles.sidebar}>
        <Logo />
        {/* Which link is current depends on the page's address. */}
        <Suspense>
          <nav aria-label="Main" className={styles.nav}>
            <NavLink href="/dashboard">Dashboard</NavLink>
            <NavLink href="/vacancies">Vacancies</NavLink>
            <NavLink href="/candidates">Candidates</NavLink>
          </nav>
        </Suspense>
        <Suspense>
          <OpenVacancies />
        </Suspense>
        <div className={styles.account}>
          <Suspense>
            <CompanyName />
          </Suspense>
          <DisplaySettings className={styles.action} />
          <form action={logOut}>
            <button className={styles.action}>Log out</button>
          </form>
        </div>
      </header>
      <main id="page" tabIndex={-1} className={styles.main}>
        <FlowLines className={styles.lines} />
        {children}
      </main>
    </div>
  );
}

/** Enough for most small businesses. The rest are on the vacancies page. */
const shortcutCount = 8;

/** Shortcuts to each open vacancy's pipeline, on screens with room for them. */
async function OpenVacancies() {
  const open = (await listVacanciesWithCounts()).filter(
    (vacancy) => vacancy.status === "published",
  );
  if (open.length === 0) return null;

  return (
    <nav aria-label="Open vacancies" className={styles.shortcuts}>
      <p>Open vacancies</p>
      {open.slice(0, shortcutCount).map((vacancy) => (
        <NavLink
          key={vacancy.id}
          href={`/vacancies/${vacancy.id}/pipeline`}
          section={`/vacancies/${vacancy.id}`}
        >
          <span>{vacancy.title}</span>
          <span className={styles.count}>
            {vacancy.candidates}
            <span className={styles.hidden}>
              {vacancy.candidates === 1 ? " candidate" : " candidates"}
            </span>
          </span>
        </NavLink>
      ))}
    </nav>
  );
}

async function CompanyName() {
  const company = await getCurrentCompany();
  return <span className={styles.company}>{company.name}</span>;
}
