import type { Metadata } from "next";
import { FlowLines } from "@/components/flow-lines";
import { Pass } from "@/components/pass";
import { SiteHeader } from "@/components/site-header";
import styles from "./auth.module.css";

export const metadata: Metadata = {
  title: { template: "%s – HireFlow", default: "HireFlow" },
};

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader />
      <main className={styles.main}>
        <FlowLines className={styles.lines} />
        <Pass>{children}</Pass>
      </main>
    </>
  );
}
