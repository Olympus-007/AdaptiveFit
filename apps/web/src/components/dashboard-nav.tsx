"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/dashboard", label: "Overview", icon: "OV" },
  { href: "/dashboard/workouts", label: "Workouts", icon: "WK" },
  { href: "/dashboard/goals", label: "My goals", icon: "GL" },
  { href: "/dashboard/progress", label: "Progress", icon: "PG" },
  { href: "/dashboard/community", label: "Community", icon: "CO" },
  { href: "/dashboard/profile", label: "Profile", icon: "ME" },
];

export default function DashboardNav() {
  const pathname = usePathname();
  return (
    <nav className="dashboard-nav" aria-label="Main navigation">
      {items.map((item) => {
        const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link className={active ? "nav-link active" : "nav-link"} href={item.href} key={item.href} aria-current={active ? "page" : undefined}>
            <span className="nav-icon" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
