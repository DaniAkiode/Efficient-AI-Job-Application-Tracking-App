import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentCompany } from "@/lib/company";
import { SiteHeader } from "@/components/site-header";
import { logOut } from "../(auth)/actions";
import styles from "./layout.module.css";

export const metadata: Metadata = {
  title: { template: "%s – HireFlow", default: "HireFlow" },
};

export default function EmployerLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader>
        <nav aria-label="Main" className={styles.nav}>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/vacancies">Vacancies</Link>
          <Link href="/candidates">Candidates</Link>
        </nav>
        <div className={styles.account}>
          <Suspense>
            <CompanyName />
          </Suspense>
          <form action={logOut}>
            <button className={styles.logOut}>Log out</button>
          </form>
        </div>
      </SiteHeader>
      <main className={styles.main}>{children}</main>
    </>
  );
}

async function CompanyName() {
  const company = await getCurrentCompany();
  return <span className={styles.company}>{company.name}</span>;
}
