"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { BreakEvenChart } from "@/components/finance/break-even-chart";
import { FeasibilityAdvisorDialog } from "@/components/finance/feasibility-advisor-dialog";
import { FeasibilityDialog } from "@/components/finance/feasibility-dialog";
import { FeasibilityBadge } from "@/components/finance/finance-badges";
import { SensitivityDialog } from "@/components/finance/sensitivity-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useServerAction } from "@/hooks/use-server-action";
import { deleteFeasibilityStudy } from "@/lib/actions/finance-actions";
import { formatUtcTimestamp } from "@/lib/dates";
import { formatCount, formatMoney, formatPercent, formatRatio } from "@/lib/finance-format";
import type { FeasibilityStudyView } from "@/lib/finance-schema";

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium leading-label text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold leading-body tabular-nums">{value}</p>
    </div>
  );
}

function DeleteStudyButton({ study }: { study: FeasibilityStudyView }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { pending, error, clearError, run } = useServerAction();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) clearError();
      }}
    >
      <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
        حذف
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>حذف طرح</DialogTitle>
          <DialogDescription>طرح «{study.title}» حذف شود؟ این کار برگشت‌پذیر نیست.</DialogDescription>
        </DialogHeader>
        {error ? <p className="text-sm leading-body text-destructive">{error}</p> : null}
        <div className="flex gap-2">
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={() => {
              run(
                () => deleteFeasibilityStudy(study.id),
                () => {
                  setOpen(false);
                  router.refresh();
                },
              );
            }}
          >
            {pending ? "در حال حذف…" : "حذف طرح"}
          </Button>
          <Button type="button" variant="secondary" disabled={pending} onClick={() => setOpen(false)}>
            انصراف
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function FeasibilityBoard({ studies }: { studies: FeasibilityStudyView[] }) {
  return (
    <section className="flex flex-col gap-field">
      <div className="flex flex-wrap items-center justify-between gap-field">
        <div>
          <h2 className="text-lg font-semibold leading-section">مطالعات امکان‌سنجی و نقطه سربه‌سر</h2>
          <p className="mt-1 text-sm leading-body text-muted-foreground">
            حاشیه فروش، نقطه سربه‌سر و بازگشت سرمایه هر طرح از همین اعداد حساب می‌شود.
          </p>
        </div>
        <FeasibilityDialog />
      </div>
      {studies.length === 0 ? (
        <Card>
          <p className="text-sm leading-body text-muted-foreground">هنوز طرح امکان‌سنجی ثبت نشده است.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-section">
          {studies.map((study) => (
            <Card key={study.id} className="flex flex-col gap-field">
              <div className="flex flex-wrap items-start justify-between gap-field">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold leading-section">{study.title}</h3>
                    <FeasibilityBadge status={study.status} />
                  </div>
                  {study.description ? (
                    <p className="mt-1 text-sm leading-body text-muted-foreground">{study.description}</p>
                  ) : null}
                  <p className="mt-1 text-xs font-medium leading-label text-muted-foreground tabular-nums">
                    {formatUtcTimestamp(study.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <SensitivityDialog study={study} />
                  <FeasibilityAdvisorDialog study={study} />
                  <DeleteStudyButton study={study} />
                </div>
              </div>
              <div className="grid gap-field sm:grid-cols-2 lg:grid-cols-4">
                <Metric label="حاشیه هر واحد" value={formatMoney(study.contributionMargin)} />
                <Metric label="سربه‌سر تعدادی" value={formatCount(study.breakEvenUnits)} />
                <Metric label="سربه‌سر مبلغی" value={formatMoney(study.breakEvenRevenue)} />
                <Metric label="سود یا زیان ماهانه" value={formatMoney(study.monthlyNetProfit)} />
                <Metric label="حاشیه ایمنی" value={formatPercent(study.marginOfSafetyPercent)} />
                <Metric
                  label="بازگشت سرمایه (ماه)"
                  value={study.paybackMonths === null ? "—" : formatRatio(study.paybackMonths)}
                />
                <Metric label="ROI سالانه" value={formatPercent(study.annualRoiPercent)} />
                <Metric label="فروش پیش‌بینی‌شده" value={formatCount(study.expectedMonthlyUnits)} />
              </div>
              {study.series && study.breakEvenUnits !== null ? (
                <BreakEvenChart series={study.series} breakEvenUnits={study.breakEvenUnits} />
              ) : (
                <p className="text-sm leading-body text-muted-foreground">
                  با این قیمت و هزینهٔ متغیر نقطهٔ سربه‌سر تعریف نمی‌شود.
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
