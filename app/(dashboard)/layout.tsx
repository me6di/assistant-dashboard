import { Suspense } from "react";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { DashboardNavLinks } from "@/components/dashboard/nav-links";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-50 text-foreground dark:bg-black">
      <aside className="flex w-64 shrink-0 flex-col border-e border-zinc-800 bg-zinc-950 text-zinc-100">
        <div className="flex h-16 items-center px-5 text-sm font-semibold tracking-tight">
          دستیار کسب‌وکار
        </div>
        <Suspense fallback={<DashboardNavLinks pathname="" />}>
          <DashboardNav />
        </Suspense>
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
