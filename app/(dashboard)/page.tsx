import { OverviewCharts } from "@/components/dashboard/overview-charts";
import { SalesFunnel } from "@/components/dashboard/sales-funnel";
import { getGoals } from "@/lib/actions/goal-actions";

export default async function DashboardPage() {
  const goals = await getGoals();

  return (
    <div className="flex flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">نمای کلی</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          قیف فروش از اهداف SMART ذخیره‌شده در مدل Goal ساخته می‌شود.
        </p>
      </div>
      <SalesFunnel goals={goals} />
      <OverviewCharts />
    </div>
  );
}
