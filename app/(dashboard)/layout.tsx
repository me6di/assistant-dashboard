"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChartBarIcon,
  FlagIcon,
  MegaphoneIcon,
  PencilSquareIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

const links = [
  { href: "/", label: "داشبورد", icon: ChartBarIcon },
  { href: "/profile", label: "پروفایل", icon: UserCircleIcon },
  { href: "/profile/edit", label: "ویرایش پروفایل", icon: PencilSquareIcon },
  { href: "/marketing-goals", label: "اهداف بازاریابی", icon: FlagIcon },
  { href: "/campaigns", label: "کمپین‌ها", icon: MegaphoneIcon },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [clientPathname, setClientPathname] = useState("");

  useEffect(() => {
    setClientPathname(pathname);
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-zinc-50 text-foreground dark:bg-black">
      <aside className="flex w-64 shrink-0 flex-col border-e border-zinc-800 bg-zinc-950 text-zinc-100">
        <div className="flex h-16 items-center px-5 text-sm font-semibold tracking-tight">
          دستیار کسب‌وکار
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? clientPathname === "/"
                : clientPathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  active ? "bg-zinc-800 text-white" : "text-zinc-300 hover:bg-zinc-900"
                }`}
              >
                <Icon className="h-5 w-5" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6 dark:border-zinc-800 dark:bg-zinc-950">
          <p className="text-sm font-medium">فضای کار</p>
          <p className="text-xs text-zinc-500">فاز ۱ · پروفایل کسب‌وکار</p>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
