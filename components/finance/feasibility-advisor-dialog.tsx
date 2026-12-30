"use client";

import { useState } from "react";

import { FeasibilityBadge } from "@/components/finance/finance-badges";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useServerAction } from "@/hooks/use-server-action";
import { adviseFeasibilityStudy } from "@/lib/actions/finance-actions";
import type { FeasibilityAdvice, FeasibilityStudyView } from "@/lib/finance-schema";

export function FeasibilityAdvisorDialog({ study }: { study: FeasibilityStudyView }) {
  const [open, setOpen] = useState(false);
  const [advice, setAdvice] = useState<FeasibilityAdvice | null>(null);
  const { pending, error, clearError, run } = useServerAction();

  function analyze() {
    run(
      () => adviseFeasibilityStudy(study.id),
      (result) => setAdvice(result.advice),
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) clearError();
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="secondary">
          تحلیل هوشمند طرح
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>تحلیل هوشمند طرح</DialogTitle>
          <DialogDescription>ارزیابی «{study.title}» با اعداد مالی و محیط کلان استراتژیک شرکت.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          <FeasibilityBadge status={study.status} />
          <Button type="button" onClick={analyze} disabled={pending}>
            {pending ? "در حال تحلیل…" : advice ? "تحلیل دوباره" : "شروع تحلیل"}
          </Button>
        </div>
        {error ? <p className="text-sm leading-body text-destructive">{error}</p> : null}
        {advice ? (
          <div className="flex flex-col gap-field">
            <Card>
              <h3 className="text-base font-semibold leading-section">جمع‌بندی اجرایی</h3>
              <p className="mt-2 text-sm leading-body">{advice.overallVerdict}</p>
            </Card>
            <Card>
              <h3 className="text-base font-semibold leading-section">هم‌خوانی استراتژیک</h3>
              <p className="mt-2 text-sm leading-body">{advice.strategicAlignment}</p>
            </Card>
            <Card>
              <h3 className="text-base font-semibold leading-section">ریسک‌های کلیدی</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {advice.keyFinancialRisks.map((item) => (
                  <li
                    key={item}
                    className="inline-flex max-w-full rounded-full bg-warning-soft px-3 py-1 text-sm leading-body text-warning"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h3 className="text-base font-semibold leading-section">اهرم‌های بهبود</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {advice.optimizationLevers.map((item) => (
                  <li
                    key={item}
                    className="inline-flex max-w-full rounded-full bg-info-soft px-3 py-1 text-sm leading-body text-info"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
