"use client";

import { useMemo, useState } from "react";
import { type UseFormReturn, useWatch } from "react-hook-form";

import { IndicatorDefinition } from "@/components/profile/indicator-definition";
import { PestelSourceBadge, PestelSourceLinks } from "@/components/profile/pestel-source-badge";
import { PestelWebReportDialog } from "@/components/profile/pestel-web-report-dialog";
import { Button } from "@/components/ui/button";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  extractPorterFromWebReports,
  runPorterAiResearch,
  type PorterResearchSuggestion,
} from "@/lib/actions/porter-research-actions";
import { utcNowIso } from "@/lib/dates";
import type { CompanyProfileInput } from "@/lib/profile-schema";
import {
  porterForces,
  porterIndicatorMatchesQuery,
  porterLevels,
  readPorterFormIndicator,
  type PorterForceKey,
  type PorterIndicatorDef,
  type PorterIndicatorForm,
} from "@/lib/strategy-frameworks";
import { cn } from "@/lib/utils";

function PorterLevelButtons({
  indicator,
  value,
  onChange,
}: {
  indicator: PorterIndicatorDef;
  value: number;
  onChange: (score: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {porterLevels.map((level) => {
        const selected = value === level;
        const definition = indicator.levels[level - 1];
        return (
          <button
            key={level}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? 0 : level)}
            className={cn(
              "flex w-full flex-col items-start gap-1 rounded-md border px-3 py-2 text-start transition-colors duration-(--duration-fast) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80",
            )}
          >
            <span className="text-sm font-semibold leading-label tabular-nums">
              {level.toLocaleString("fa-IR")} · {definition.title}
            </span>
            <span
              className={cn(
                "text-xs font-medium leading-label",
                selected ? "text-primary-foreground" : "text-muted-foreground",
              )}
            >
              {definition.benchmark}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function updatePorterIndicator(
  form: UseFormReturn<CompanyProfileInput>,
  force: PorterForceKey,
  key: string,
  patch: Partial<PorterIndicatorForm>,
) {
  const current = form.getValues("porterIndicators");
  const item = readPorterFormIndicator(current, force, key);
  form.setValue(
    "porterIndicators",
    {
      ...current,
      [force]: {
        ...current[force],
        [key]: { ...item, ...patch },
      },
    } as CompanyProfileInput["porterIndicators"],
    { shouldDirty: true, shouldValidate: true },
  );
}

function selectedKeysForForce(
  form: UseFormReturn<CompanyProfileInput>,
  force: PorterForceKey,
): string[] {
  const current = form.getValues("porterIndicators");
  const group = porterForces.find((item) => item.key === force);
  if (!group) return [];
  return group.indicators
    .filter((indicator) => readPorterFormIndicator(current, force, indicator.key).selected)
    .map((indicator) => indicator.key);
}

export function PorterMesoFields({ form }: { form: UseFormReturn<CompanyProfileInput> }) {
  const porterIndicators = useWatch({ control: form.control, name: "porterIndicators" });
  const country = useWatch({ control: form.control, name: "country" });
  const industry = useWatch({ control: form.control, name: "industry" });
  const [porterQuery, setPorterQuery] = useState("");
  const [pendingScope, setPendingScope] = useState<string | null>(null);
  const [researchMessage, setResearchMessage] = useState<string | null>(null);
  const [dialogScope, setDialogScope] = useState<{
    title: string;
    keys: string[];
  } | null>(null);

  const porterSearchActive = porterQuery.trim().length > 0;
  const porterMatchCount = porterForces.reduce(
    (count, force) =>
      count +
      force.indicators.filter((indicator) =>
        porterIndicatorMatchesQuery(indicator, porterQuery),
      ).length,
    0,
  );

  const contextReady = country.trim().length > 0 && industry.trim().length > 0;
  const pending = pendingScope !== null;

  function applySuggestions(results: PorterResearchSuggestion[]) {
    for (const result of results) {
      updatePorterIndicator(form, result.force, result.key, {
        selected: true,
        score: result.score,
        note: result.note,
        sourceType: result.sourceType,
        sourceUrls: result.sourceUrls,
        sourceNote: result.sourceNote,
        updatedAtUtc: result.updatedAtUtc,
      });
    }
  }

  async function runResearch(scope: string, keys: string[]) {
    if (keys.length === 0) {
      setResearchMessage("ابتدا حداقل یک شاخص را انتخاب کنید.");
      return;
    }
    if (!contextReady) {
      setResearchMessage("کشور مورد نظر و نوع صنعت را در تب کلان مشخص کنید.");
      return;
    }

    setPendingScope(scope);
    setResearchMessage(null);
    try {
      const result = await runPorterAiResearch({
        country: country.trim(),
        industry: industry.trim(),
        indicatorKeys: keys,
      });
      if (!result.ok) {
        setResearchMessage(result.message);
        return;
      }
      applySuggestions(result.results);
      const warning = result.warnings[0];
      setResearchMessage(
        warning
          ? `نتیجه دیپ ریسرچ روی فرم نشست. ${warning} در صورت نیاز ویرایش کنید و ذخیره کنید.`
          : "نتیجه دیپ ریسرچ روی شاخص‌های انتخاب‌شده نشست. در صورت نیاز ویرایش کنید و ذخیره کنید.",
      );
    } catch {
      setResearchMessage("دیپ ریسرچ انجام نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setPendingScope(null);
    }
  }

  async function runWebExtract(keys: string[], urls: string[], reportText: string) {
    if (keys.length === 0) {
      setResearchMessage("ابتدا حداقل یک شاخص را انتخاب کنید.");
      return;
    }
    if (!contextReady) {
      setResearchMessage("کشور مورد نظر و نوع صنعت را در تب کلان مشخص کنید.");
      return;
    }

    setPendingScope("web");
    setResearchMessage(null);
    try {
      const result = await extractPorterFromWebReports({
        country: country.trim(),
        industry: industry.trim(),
        indicatorKeys: keys,
        urls,
        reportText,
      });
      if (!result.ok) {
        setResearchMessage(result.message);
        return;
      }
      applySuggestions(result.results);
      setDialogScope(null);
      const warning =
        result.warnings.length > 0 ? ` هشدار: ${result.warnings.join(" ")}` : "";
      setResearchMessage(
        `نتیجه گزارش سایت روی شاخص‌های انتخاب‌شده نشست.${warning} در صورت نیاز ویرایش کنید و ذخیره کنید.`,
      );
    } catch {
      setResearchMessage("استخراج از گزارش سایت انجام نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setPendingScope(null);
    }
  }

  const dialogTitle = useMemo(() => dialogScope?.title ?? "", [dialogScope]);

  return (
    <>
      <p className="text-xs font-medium leading-label text-muted-foreground">
        فقط شاخص‌هایی را انتخاب کنید که برای رقابت این صنعت معنا دارند. پس از انتخاب، شدت فشار را از ۱
        (فشار خیلی کم) تا ۵ (فشار خیلی زیاد) مشخص کنید یا با دیپ ریسرچ و گزارش سایت پیشنهاد بگیرید.
        دیپ ریسرچ بر اساس کشور و صنعت ثبت‌شده در تب کلان انجام می‌شود. جمع‌بندی هر نیرو اختیاری است.
      </p>
      <div className="flex flex-col gap-2">
        <label htmlFor="porter-indicator-search" className="text-sm font-medium leading-label">
          جستجوی سریع شاخص
        </label>
        <Input
          id="porter-indicator-search"
          value={porterQuery}
          onChange={(event) => setPorterQuery(event.target.value)}
          placeholder="مثلاً تعرفه یا هزینه تغییر"
          autoComplete="off"
        />
        {porterSearchActive ? (
          <p className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
            {porterMatchCount.toLocaleString("fa-IR")} شاخص مطابق جستجو
          </p>
        ) : null}
      </div>
      {researchMessage ? (
        <p className="text-sm leading-body text-muted-foreground">{researchMessage}</p>
      ) : null}
      {porterSearchActive && porterMatchCount === 0 ? (
        <p className="text-sm leading-body text-muted-foreground">شاخصی با این عبارت پیدا نشد.</p>
      ) : null}
      {porterForces.map((force, index) => {
        const selectedCount = force.indicators.filter(
          (indicator) =>
            readPorterFormIndicator(porterIndicators, force.key, indicator.key).selected,
        ).length;
        const visibleIndicators = force.indicators.filter((indicator) =>
          porterIndicatorMatchesQuery(indicator, porterQuery),
        );
        if (porterSearchActive && visibleIndicators.length === 0) return null;
        const forceScope = `force:${force.key}`;
        return (
          <details
            key={force.key}
            className="rounded-lg border border-border bg-background p-card"
            open={porterSearchActive || index === 0}
          >
            <summary className="cursor-pointer text-base font-semibold leading-section">
              <span className="inline-flex flex-wrap items-baseline gap-2">
                {force.title}
                <span className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
                  {selectedCount.toLocaleString("fa-IR")} از{" "}
                  {force.indicators.length.toLocaleString("fa-IR")} انتخاب‌شده
                </span>
              </span>
            </summary>
            <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
              {force.hint}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={pending || selectedCount === 0}
                onClick={() =>
                  void runResearch(forceScope, selectedKeysForForce(form, force.key))
                }
              >
                {pendingScope === forceScope
                  ? "در حال دیپ ریسرچ…"
                  : "دیپ ریسرچ هوش مصنوعی این نیرو"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={pending || selectedCount === 0}
                onClick={() =>
                  setDialogScope({
                    title: `شاخص‌های انتخاب‌شده نیروی ${force.title}.`,
                    keys: selectedKeysForForce(form, force.key),
                  })
                }
              >
                استخراج از لینک/گزارش سایت این نیرو
              </Button>
            </div>
            <div className="mt-field flex flex-col gap-field">
              {visibleIndicators.map((indicator) => {
                const item = readPorterFormIndicator(
                  porterIndicators,
                  force.key,
                  indicator.key,
                );
                const indicatorScope = `indicator:${force.key}:${indicator.key}`;
                const scoreError = (
                  form.formState.errors.porterIndicators?.[force.key] as
                    | Record<string, { score?: { message?: string } } | undefined>
                    | undefined
                )?.[indicator.key]?.score?.message;
                return (
                  <div
                    key={indicator.key}
                    className="flex flex-col gap-2 rounded-md border border-border p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="flex min-w-0 flex-1 items-start gap-2">
                        <input
                          type="checkbox"
                          className="mt-1 size-4 shrink-0 rounded-sm border-input accent-primary"
                          checked={item.selected}
                          onChange={(event) =>
                            updatePorterIndicator(form, force.key, indicator.key, {
                              selected: event.target.checked,
                              sourceType: event.target.checked ? item.sourceType : "manual",
                            })
                          }
                        />
                        <span className="text-sm font-medium leading-label">{indicator.title}</span>
                      </label>
                      <div className="flex items-center gap-2">
                        {item.selected ? <PestelSourceBadge sourceType={item.sourceType} /> : null}
                        <IndicatorDefinition
                          title={indicator.title}
                          englishTitle={indicator.englishTitle}
                          definition={indicator.definitionAndRole}
                        />
                      </div>
                    </div>
                    {item.selected ? (
                      <>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={pending}
                            onClick={() =>
                              updatePorterIndicator(form, force.key, indicator.key, {
                                sourceType: "manual",
                                updatedAtUtc: utcNowIso(),
                              })
                            }
                          >
                            ثبت به‌عنوان ورود مدیر
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={pending}
                            onClick={() => void runResearch(indicatorScope, [indicator.key])}
                          >
                            {pendingScope === indicatorScope
                              ? "در حال دیپ ریسرچ…"
                              : "دیپ ریسرچ هوش مصنوعی"}
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            disabled={pending}
                            onClick={() =>
                              setDialogScope({
                                title: `شاخص ${indicator.title}.`,
                                keys: [indicator.key],
                              })
                            }
                          >
                            استخراج از لینک/گزارش سایت
                          </Button>
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-label">شدت فشار رقابتی</p>
                          <div className="mt-2">
                            <PorterLevelButtons
                              indicator={indicator}
                              value={item.score}
                              onChange={(score) =>
                                updatePorterIndicator(form, force.key, indicator.key, {
                                  score,
                                  sourceType: "manual",
                                  updatedAtUtc: utcNowIso(),
                                })
                              }
                            />
                          </div>
                          {scoreError ? (
                            <p className="mt-1 text-sm text-destructive">{scoreError}</p>
                          ) : null}
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-label">یادداشت اختیاری</p>
                          <Textarea
                            className="mt-2"
                            rows={2}
                            value={item.note}
                            onChange={(event) =>
                              updatePorterIndicator(form, force.key, indicator.key, {
                                note: event.target.value,
                                sourceType: "manual",
                                updatedAtUtc: utcNowIso(),
                              })
                            }
                          />
                        </div>
                        {item.sourceNote ? (
                          <p className="text-xs font-medium leading-label text-muted-foreground">
                            استناد منبع: {item.sourceNote}
                          </p>
                        ) : null}
                        <PestelSourceLinks urls={item.sourceUrls} />
                      </>
                    ) : null}
                  </div>
                );
              })}
              <FormField
                control={form.control}
                name={`porterSummaries.${force.key as PorterForceKey}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>جمع‌بندی {force.title}</FormLabel>
                    <FormDescription>توضیح تکمیلی اختیاری برای این نیرو</FormDescription>
                    <FormControl>
                      <Textarea rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </details>
        );
      })}

      <PestelWebReportDialog
        open={dialogScope !== null}
        pending={pendingScope === "web"}
        title={dialogTitle}
        onOpenChange={(open) => {
          if (!open && pendingScope !== "web") setDialogScope(null);
        }}
        onSubmit={({ urls, reportText }) => {
          if (!dialogScope) return;
          void runWebExtract(dialogScope.keys, urls, reportText);
        }}
      />
    </>
  );
}
