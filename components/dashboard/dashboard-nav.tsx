"use client";

import { usePathname } from "next/navigation";

import { DashboardNavLinks } from "@/components/dashboard/nav-links";

export function DashboardNav() {
  return <DashboardNavLinks pathname={usePathname()} />;
}
