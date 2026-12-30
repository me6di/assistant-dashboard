import { Suspense } from "react";

import { DashboardHeaderLabel } from "@/components/dashboard/dashboard-header-label";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { DemoDataControls } from "@/components/dashboard/demo-data-controls";
import { DashboardNavLinks } from "@/components/dashboard/nav-links";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground print:block">
      <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col overflow-hidden border-e border-sidebar-border bg-sidebar text-sidebar-foreground print:hidden">
        <div className="flex h-16 items-center border-b border-sidebar-border px-5 text-sm font-semibold">
          دستیار کسب‌وکار
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Suspense fallback={<DashboardNavLinks pathname="" />}>
            <DashboardNav />
          </Suspense>
        </div>
        <div className="shrink-0 p-3 print:hidden">
          <DemoDataControls />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col print:block">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6 print:hidden">
          <p className="text-sm font-medium">فضای کار</p>
          <Suspense
            fallback={
              <p className="text-xs font-medium leading-label text-muted-foreground">فضای کاری</p>
            }
          >
            <DashboardHeaderLabel />
          </Suspense>
        </header>
        <main className="flex-1 p-page print:p-0">{children}</main>
      </div>
    </div>
  );
}
