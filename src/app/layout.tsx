import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HireFlow – Simple hiring for small businesses",
  description:
    "Post jobs, collect applications and track every candidate in one place.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
