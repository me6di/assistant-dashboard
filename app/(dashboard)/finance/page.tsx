import { connection } from "next/server";

import { CampaignFinanceTable } from "@/components/finance/campaign-finance-table";
import { FeasibilityBoard } from "@/components/finance/feasibility-board";
import { Card } from "@/components/ui/card";
import { getFinancePageData } from "@/lib/actions/finance-actions";
import { formatMoney, formatPercent } from "@/lib/finance-format";

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <p className="text-xs font-medium leading-label text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-bold leading-kpi tabular-nums">{value}</p>
    </Card>
  );
}

export default async function FinancePage() {
  await connection();
  const data = await getFinancePageData();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">مالی و امکان‌سنجی</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          عملکرد واقعی کمپین‌ها و نقطه سربه‌سر طرح‌های فروش را در یک‌جا ببینید.
        </p>
      </div>
      {data.hasCompany ? (
        <>
          <section className="grid gap-field sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="کل بودجه برنامه‌ریزی‌شده" value={formatMoney(data.kpis.plannedBudget)} />
            <KpiCard label="کل هزینه واقعی" value={formatMoney(data.kpis.actualSpend)} />
            <KpiCard label="کل درآمد واقعی" value={formatMoney(data.kpis.actualRevenue)} />
            <KpiCard label="میانگین ROI" value={formatPercent(data.kpis.averageRoiPercent)} />
          </section>
          <CampaignFinanceTable campaigns={data.campaigns} />
          <FeasibilityBoard studies={data.studies} />
        </>
      ) : (
        <Card>
          <p className="text-sm leading-body text-muted-foreground">ابتدا پروفایل شرکت را ذخیره کنید.</p>
        </Card>
      )}
    </div>
  );
}
