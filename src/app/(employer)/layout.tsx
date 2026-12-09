import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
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
      </SiteHeader>
      <main className={styles.main}>{children}</main>
    </>
  );
}
