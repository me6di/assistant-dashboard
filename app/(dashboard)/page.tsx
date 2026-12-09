import { connection } from "next/server";

import { ExecutiveSummary } from "@/components/dashboard/executive-summary";
import { OverviewCharts } from "@/components/dashboard/overview-charts";
import { SalesFunnel } from "@/components/dashboard/sales-funnel";
import { getFinancePageData } from "@/lib/actions/finance-actions";
import { getGoals } from "@/lib/actions/goal-actions";
import { getSurveys } from "@/lib/actions/survey-actions";
import { formatCount, formatMoney, formatPercent } from "@/lib/finance-format";

export default async function DashboardPage() {
  await connection();
  const [goals, finance, surveys] = await Promise.all([
    getGoals(),
    getFinancePageData(),
    getSurveys(),
  ]);
  const responseCount = surveys.reduce((sum, survey) => sum + survey.responseCount, 0);
  const feasibleStudies = finance.studies.filter((study) => study.status === "FEASIBLE").length;
  const campaignSummary =
    finance.kpis.averageRoiPercent === null
      ? {
          href: "/campaigns",
          label: "بودجه کل کمپین‌ها",
          value: formatMoney(finance.kpis.plannedBudget),
        }
      : {
          href: "/finance",
          label: "میانگین ROI کمپین‌ها",
          value: formatPercent(finance.kpis.averageRoiPercent),
        };

  return (
    <div className="flex flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">نمای کلی</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          قیف فروش از اهداف SMART ذخیره‌شده در مدل Goal ساخته می‌شود.
        </p>
      </div>
      <ExecutiveSummary
        items={[
          {
            href: "/marketing-goals",
            label: "اهداف SMART",
            value: formatCount(goals.length),
          },
          campaignSummary,
          {
            href: "/surveys",
            label: "پاسخ‌های نظرسنجی",
            value: formatCount(responseCount),
          },
          {
            href: "/finance",
            label: "طرح‌های شدنی",
            value: `${formatCount(feasibleStudies)} از ${formatCount(finance.studies.length)}`,
          },
        ]}
      />
      <SalesFunnel goals={goals} />
      <OverviewCharts />
    </div>
  );
}
