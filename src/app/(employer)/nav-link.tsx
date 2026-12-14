"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** A menu link that's marked as current on its page, and any page beneath it. */
export function NavLink({
  href,
  section = href,
  children,
}: {
  href: string;
  /** The start of the addresses this link covers, if it isn't the link itself. */
  section?: string;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const inside = path === section || path.startsWith(`${section}/`);

  return (
    <Link
      href={href}
      aria-current={path === href ? "page" : inside ? "true" : undefined}
    >
      {children}
    </Link>
  );
}
