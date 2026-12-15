"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { generateExecutiveReportSummary } from "@/lib/actions/report-actions";
import type { ExecutiveArea, ExecutiveReportSummary } from "@/lib/report-schema";

type SummaryState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; summary: ExecutiveReportSummary };

const ReportSummaryContext = createContext<{
  state: SummaryState;
  run: () => void;
} | null>(null);

function useReportSummary() {
  const value = useContext(ReportSummaryContext);
  if (!value) {
    throw new Error("جمع‌بندی گزارش بیرون از محدوده‌اش صدا زده شد.");
  }
  return value;
}

const areaTone: Record<ExecutiveArea, string> = {
  بازاریابی: "bg-info-soft text-info",
  مالی: "bg-warning-soft text-warning",
  "تحقیقات بازار": "bg-success-soft text-success",
  استراتژی: "bg-secondary text-secondary-foreground",
};

export function ReportSummaryProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SummaryState>({ status: "idle" });

  async function run() {
    setState({ status: "loading" });
    const result = await generateExecutiveReportSummary();
    if (!result.ok) {
      setState({ status: "error", message: result.message });
      return;
    }
    setState({ status: "ready", summary: result.summary });
  }

  return (
    <ReportSummaryContext.Provider value={{ state, run }}>{children}</ReportSummaryContext.Provider>
  );
}

export function RunExecutiveSummaryButton() {
  const { state, run } = useReportSummary();
  const loading = state.status === "loading";

  return (
    <Button className="print:hidden" disabled={loading} onClick={() => void run()}>
      {loading ? "در حال جمع‌بندی…" : "جمع‌بندی هوشمند"}
    </Button>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 flex flex-col gap-2">
      {items.map((item) => (
        <li key={item} className="text-sm leading-body">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function ExecutiveSummarySection() {
  const { state } = useReportSummary();

  return (
    <section className="flex flex-col gap-field">
      <h2 className="text-lg font-semibold leading-section">جمع‌بندی هیئت‌مدیره</h2>
      {state.status === "idle" ? (
        <p className="text-sm leading-body text-muted-foreground print:hidden">
          جمع‌بندی هوشمند هنوز اجرا نشده است. با دکمهٔ بالای گزارش، تحلیل یکپارچه را بسازید.
        </p>
      ) : null}
      {state.status === "loading" ? (
        <p className="text-sm leading-body text-muted-foreground print:hidden">در حال تهیهٔ جمع‌بندی…</p>
      ) : null}
      {state.status === "error" ? (
        <p className="inline-flex w-fit rounded-full bg-destructive-soft px-3 py-1 text-sm leading-body text-destructive print:hidden">
          {state.message}
        </p>
      ) : null}
      {state.status === "ready" ? (
        <div className="grid gap-field lg:grid-cols-2">
          <Card className="report-card lg:col-span-2">
            <h3 className="text-base font-semibold leading-section">جمع‌بندی مدیرعامل</h3>
            <p className="mt-2 text-sm leading-body whitespace-pre-wrap">{state.summary.boardSummary}</p>
          </Card>
          <Card className="report-card">
            <h3 className="text-base font-semibold leading-section">نقاط قوت</h3>
            <BulletList items={state.summary.topStrengths} />
          </Card>
          <Card className="report-card">
            <h3 className="text-base font-semibold leading-section">شکاف‌ها و ریسک‌ها</h3>
            <BulletList items={state.summary.criticalGaps} />
          </Card>
          <Card className="report-card lg:col-span-2">
            <h3 className="text-base font-semibold leading-section">برنامهٔ ۹۰ روز آینده</h3>
            <ul className="mt-3 flex flex-col gap-3">
              {state.summary.next90DaysPlan.map((item) => (
                <li key={`${item.area}-${item.action}`} className="flex flex-col gap-2">
                  <span
                    className={`inline-flex w-fit rounded-full px-2 py-0.5 text-xs font-medium ${areaTone[item.area]}`}
                  >
                    {item.area}
                  </span>
                  <p className="text-sm leading-body">{item.action}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}
    </section>
  );
}
