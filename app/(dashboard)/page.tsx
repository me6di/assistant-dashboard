import { Suspense } from "react";

import { OverviewCharts } from "@/components/dashboard/overview-charts";
import { SalesFunnel } from "@/components/dashboard/sales-funnel";
import {
  getMarketingGoals,
  type SavedMarketingGoal,
} from "@/lib/actions/marketing-goal-actions";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">نمای کلی</h1>
        <p className="mt-1 text-sm text-zinc-500">
          قیف فروش از اهداف بازاریابی ذخیره‌شده ساخته می‌شود.
        </p>
      </div>
      <Suspense fallback={<p className="text-sm text-zinc-500">در حال چیدن قیف فروش…</p>}>
        <SalesFunnelSection />
      </Suspense>
      <OverviewCharts />
    </div>
  );
}

async function SalesFunnelSection() {
  let goals: SavedMarketingGoal[] = [];
  let warning: string | null = null;
  try {
    goals = await getMarketingGoals();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "sales funnel load failed");
    warning = "خواندن اهداف برای قیف فروش ممکن نشد.";
  }

  return <SalesFunnel goals={goals} warning={warning} />;
}
