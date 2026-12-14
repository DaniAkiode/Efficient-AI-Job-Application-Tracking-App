import type { Metadata } from "next";
import { Geist, Sora } from "next/font/google";
import { displayScript } from "@/lib/display";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const sora = Sora({
  variable: "--font-sora",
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
    // The script below changes this element before React starts, which is expected.
    <html
      lang="en-GB"
      className={`${geist.variable} ${sora.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: displayScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
