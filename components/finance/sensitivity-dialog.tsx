"use client";

import { useState } from "react";

import { FeasibilityBadge } from "@/components/finance/finance-badges";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import {
  calculateFeasibilityMetrics,
  scaleFeasibilityInput,
  type FeasibilityInput,
  type FeasibilityMetrics,
} from "@/lib/finance";
import { formatCount, formatMoney, formatPercent, formatRatio } from "@/lib/finance-format";
import type { FeasibilityStudyView } from "@/lib/finance-schema";

type Adjustment = {
  price: number;
  variable: number;
  fixed: number;
  units: number;
};

const baselineAdjustment: Adjustment = { price: 0, variable: 0, fixed: 0, units: 0 };

const sliders = [
  { key: "price", label: "قیمت فروش" },
  { key: "variable", label: "هزینه متغیر" },
  { key: "fixed", label: "هزینه ثابت" },
  { key: "units", label: "فروش ماهانه" },
] as const satisfies ReadonlyArray<{ key: keyof Adjustment; label: string }>;

function studyInput(study: FeasibilityStudyView): FeasibilityInput {
  return {
    fixedCosts: study.fixedCosts,
    variableCostPerUnit: study.variableCostPerUnit,
    sellingPricePerUnit: study.sellingPricePerUnit,
    expectedMonthlyUnits: study.expectedMonthlyUnits,
    initialInvestment: study.initialInvestment,
  };
}

function toneClass(tone: "better" | "worse" | "same"): string {
  if (tone === "better") return "text-success";
  if (tone === "worse") return "text-destructive";
  return "text-foreground";
}

function compare(
  baseline: number | null,
  scenario: number | null,
  lowerIsBetter: boolean,
): "better" | "worse" | "same" {
  if (baseline === null && scenario === null) return "same";
  if (baseline === null) return "better";
  if (scenario === null) return "worse";
  if (scenario === baseline) return "same";
  const improved = lowerIsBetter ? scenario < baseline : scenario > baseline;
  return improved ? "better" : "worse";
}

function ComparedRow({
  label,
  baseline,
  scenario,
  tone,
}: {
  label: string;
  baseline: string;
  scenario: string;
  tone: "better" | "worse" | "same";
}) {
  return (
    <div className="grid grid-cols-3 gap-2 border-b border-border py-2 last:border-b-0">
      <p className="text-xs font-medium leading-label text-muted-foreground">{label}</p>
      <p className="text-sm leading-body tabular-nums">{baseline}</p>
      <p className={`text-sm font-semibold leading-body tabular-nums ${toneClass(tone)}`}>{scenario}</p>
    </div>
  );
}

function rows(baseline: FeasibilityMetrics, scenario: FeasibilityMetrics) {
  return [
    {
      label: "سربه‌سر تعدادی",
      baseline: formatCount(baseline.breakEvenUnits),
      scenario: formatCount(scenario.breakEvenUnits),
      tone: compare(baseline.breakEvenUnits, scenario.breakEvenUnits, true),
    },
    {
      label: "سود ماهانه",
      baseline: formatMoney(baseline.monthlyNetProfit),
      scenario: formatMoney(scenario.monthlyNetProfit),
      tone: compare(baseline.monthlyNetProfit, scenario.monthlyNetProfit, false),
    },
    {
      label: "حاشیه ایمنی",
      baseline: formatPercent(baseline.marginOfSafetyPercent),
      scenario: formatPercent(scenario.marginOfSafetyPercent),
      tone: compare(baseline.marginOfSafetyPercent, scenario.marginOfSafetyPercent, false),
    },
    {
      label: "بازگشت سرمایه (ماه)",
      baseline: baseline.paybackMonths === null ? "—" : formatRatio(baseline.paybackMonths),
      scenario: scenario.paybackMonths === null ? "—" : formatRatio(scenario.paybackMonths),
      tone: compare(baseline.paybackMonths, scenario.paybackMonths, true),
    },
  ];
}

export function SensitivityDialog({ study }: { study: FeasibilityStudyView }) {
  const [open, setOpen] = useState(false);
  const [adjustment, setAdjustment] = useState<Adjustment>(baselineAdjustment);
  const baseInput = studyInput(study);
  const scenarioInput = scaleFeasibilityInput(baseInput, {
    pricePercent: adjustment.price,
    variablePercent: adjustment.variable,
    fixedPercent: adjustment.fixed,
    unitsPercent: adjustment.units,
  });
  const baseline = calculateFeasibilityMetrics(baseInput);
  const scenario = calculateFeasibilityMetrics(scenarioInput);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setAdjustment(baselineAdjustment);
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="secondary">
          تحلیل حساسیت
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>تحلیل حساسیت</DialogTitle>
          <DialogDescription>
            درصد قیمت، هزینه‌ها و فروش «{study.title}» را جابه‌جا کنید تا سناریو کنار حالت پایه دیده شود.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-field">
          {sliders.map((slider) => (
            <div key={slider.key} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium leading-body">{slider.label}</p>
                <p className="text-sm leading-body text-muted-foreground tabular-nums">
                  {adjustment[slider.key].toLocaleString("fa-IR")}%
                </p>
              </div>
              <Slider
                min={-50}
                max={50}
                step={1}
                value={[adjustment[slider.key]]}
                onValueChange={(value) => {
                  const next = value[0] ?? 0;
                  setAdjustment((current) => ({ ...current, [slider.key]: next }));
                }}
              />
            </div>
          ))}
          <div>
            <Button type="button" variant="secondary" onClick={() => setAdjustment(baselineAdjustment)}>
              بازنشانی به مقادیر پایه
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <p className="text-xs font-medium leading-label text-muted-foreground">شاخص</p>
            <p className="text-xs font-medium leading-label text-muted-foreground">پایه</p>
            <p className="text-xs font-medium leading-label text-muted-foreground">سناریو</p>
          </div>
          <div>
            {rows(baseline, scenario).map((row) => (
              <ComparedRow key={row.label} {...row} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-field">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium leading-label text-muted-foreground">وضعیت پایه</span>
              <FeasibilityBadge status={baseline.status} />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium leading-label text-muted-foreground">وضعیت سناریو</span>
              <FeasibilityBadge status={scenario.status} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
