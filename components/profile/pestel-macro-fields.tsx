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
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  extractPestelFromWebReports,
  runPestelAiResearch,
  type PestelResearchSuggestion,
} from "@/lib/actions/pestel-research-actions";
import { utcNowIso } from "@/lib/dates";
import type { CompanyProfileInput } from "@/lib/profile-schema";
import {
  pestelDimensions,
  pestelFrequentCountries,
  pestelIndicatorMatchesQuery,
  pestelLevels,
  readPestelFormIndicator,
  type PestelDimensionKey,
  type PestelIndicatorDef,
  type PestelIndicatorForm,
} from "@/lib/strategy-frameworks";
import { cn } from "@/lib/utils";

const OTHER_COUNTRY = "__other__";

function PestelLevelButtons({
  indicator,
  value,
  onChange,
}: {
  indicator: PestelIndicatorDef;
  value: number;
  onChange: (level: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {pestelLevels.map((level) => {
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

function updatePestelIndicator(
  form: UseFormReturn<CompanyProfileInput>,
  dimension: PestelDimensionKey,
  key: string,
  patch: Partial<PestelIndicatorForm>,
) {
  const current = form.getValues("pestelIndicators");
  const item = readPestelFormIndicator(current, dimension, key);
  form.setValue(
    "pestelIndicators",
    {
      ...current,
      [dimension]: {
        ...current[dimension],
        [key]: { ...item, ...patch },
      },
    } as CompanyProfileInput["pestelIndicators"],
    { shouldDirty: true, shouldValidate: true },
  );
}

function selectedKeysForDimension(
  form: UseFormReturn<CompanyProfileInput>,
  dimension: PestelDimensionKey,
): string[] {
  const current = form.getValues("pestelIndicators");
  const group = pestelDimensions.find((item) => item.key === dimension);
  if (!group) return [];
  return group.indicators
    .filter((indicator) => readPestelFormIndicator(current, dimension, indicator.key).selected)
    .map((indicator) => indicator.key);
}

export function PestelMacroFields({ form }: { form: UseFormReturn<CompanyProfileInput> }) {
  const pestelIndicators = useWatch({ control: form.control, name: "pestelIndicators" });
  const country = useWatch({ control: form.control, name: "country" });
  const industry = useWatch({ control: form.control, name: "industry" });
  const [pestelQuery, setPestelQuery] = useState("");
  const [pendingScope, setPendingScope] = useState<string | null>(null);
  const [researchMessage, setResearchMessage] = useState<string | null>(null);
  const [dialogScope, setDialogScope] = useState<{
    title: string;
    keys: string[];
  } | null>(null);

  const pestelSearchActive = pestelQuery.trim().length > 0;
  const pestelMatchCount = pestelDimensions.reduce(
    (count, dimension) =>
      count +
      dimension.indicators.filter((indicator) =>
        pestelIndicatorMatchesQuery(indicator, pestelQuery),
      ).length,
    0,
  );

  const countrySelectValue = pestelFrequentCountries.includes(
    country as (typeof pestelFrequentCountries)[number],
  )
    ? country
    : OTHER_COUNTRY;

  const contextReady = country.trim().length > 0 && industry.trim().length > 0;

  const pending = pendingScope !== null;

  function applySuggestions(results: PestelResearchSuggestion[]) {
    for (const result of results) {
      updatePestelIndicator(form, result.dimension, result.key, {
        selected: true,
        level: result.level,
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
      setResearchMessage("کشور مورد نظر و نوع صنعت را مشخص کنید.");
      return;
    }

    setPendingScope(scope);
    setResearchMessage(null);
    try {
      const result = await runPestelAiResearch({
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
      setResearchMessage("کشور مورد نظر و نوع صنعت را مشخص کنید.");
      return;
    }

    setPendingScope("web");
    setResearchMessage(null);
    try {
      const result = await extractPestelFromWebReports({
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
      <div className="rounded-lg border border-border bg-background p-card">
        <h2 className="text-base font-semibold leading-section">بافت تحلیل کلان</h2>
        <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
          کشور مورد نظر و نوع صنعت مبنای دیپ ریسرچ و استخراج از گزارش هستند. نوع صنعت با صنعت شرکت
          هنگام ذخیره همگام می‌شود.
        </p>
        <div className="mt-field grid gap-field sm:grid-cols-2">
          <FormField
            control={form.control}
            name="country"
            render={({ field }) => (
              <FormItem>
                <FormLabel>کشور مورد نظر</FormLabel>
                <FormControl>
                  <Select
                    value={countrySelectValue}
                    onChange={(event) => {
                      const next = event.target.value;
                      field.onChange(next === OTHER_COUNTRY ? "" : next);
                    }}
                  >
                    {pestelFrequentCountries.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                    <option value={OTHER_COUNTRY}>کشور دیگر</option>
                  </Select>
                </FormControl>
                {countrySelectValue === OTHER_COUNTRY ? (
                  <Input
                    className="mt-2"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder="نام کشور را بنویسید"
                  />
                ) : null}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="industry"
            render={({ field }) => (
              <FormItem>
                <FormLabel>نوع صنعت</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormDescription>با صنعت شرکت یکی است و هنگام ذخیره همگام می‌شود.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      <p className="text-xs font-medium leading-label text-muted-foreground">
        فقط شاخص‌هایی را انتخاب کنید که برای این کسب‌وکار معنا دارند. پس از انتخاب، وضعیت را نسبت به
        حالت نرمال مشخص کنید یا با دیپ ریسرچ و گزارش سایت پیشنهاد بگیرید. جمع‌بندی هر بُعد اختیاری است.
      </p>
      <div className="flex flex-col gap-2">
        <label htmlFor="pestel-indicator-search" className="text-sm font-medium leading-label">
          جستجوی سریع شاخص
        </label>
        <Input
          id="pestel-indicator-search"
          value={pestelQuery}
          onChange={(event) => setPestelQuery(event.target.value)}
          placeholder="مثلاً تورم یا مالیات"
          autoComplete="off"
        />
        {pestelSearchActive ? (
          <p className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
            {pestelMatchCount.toLocaleString("fa-IR")} شاخص مطابق جستجو
          </p>
        ) : null}
      </div>
      {researchMessage ? (
        <p className="text-sm leading-body text-muted-foreground">{researchMessage}</p>
      ) : null}
      {pestelSearchActive && pestelMatchCount === 0 ? (
        <p className="text-sm leading-body text-muted-foreground">شاخصی با این عبارت پیدا نشد.</p>
      ) : null}
      {pestelDimensions.map((dimension, index) => {
        const selectedCount = dimension.indicators.filter(
          (indicator) =>
            readPestelFormIndicator(pestelIndicators, dimension.key, indicator.key).selected,
        ).length;
        const visibleIndicators = dimension.indicators.filter((indicator) =>
          pestelIndicatorMatchesQuery(indicator, pestelQuery),
        );
        if (pestelSearchActive && visibleIndicators.length === 0) return null;
        const dimensionScope = `dimension:${dimension.key}`;
        return (
          <details
            key={dimension.key}
            className="rounded-lg border border-border bg-background p-card"
            open={pestelSearchActive || index === 0}
          >
            <summary className="cursor-pointer text-base font-semibold leading-section">
              <span className="inline-flex flex-wrap items-baseline gap-2">
                {dimension.title}
                <span className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
                  {selectedCount.toLocaleString("fa-IR")} از{" "}
                  {dimension.indicators.length.toLocaleString("fa-IR")} انتخاب‌شده
                </span>
              </span>
            </summary>
            <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
              {dimension.hint}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={pending || selectedCount === 0}
                onClick={() =>
                  void runResearch(dimensionScope, selectedKeysForDimension(form, dimension.key))
                }
              >
                {pendingScope === dimensionScope
                  ? "در حال دیپ ریسرچ…"
                  : "دیپ ریسرچ هوش مصنوعی این بُعد"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={pending || selectedCount === 0}
                onClick={() =>
                  setDialogScope({
                    title: `شاخص‌های انتخاب‌شده بُعد ${dimension.title}.`,
                    keys: selectedKeysForDimension(form, dimension.key),
                  })
                }
              >
                استخراج از لینک/گزارش سایت این بُعد
              </Button>
            </div>
            <div className="mt-field flex flex-col gap-field">
              {visibleIndicators.map((indicator) => {
                const item = readPestelFormIndicator(
                  pestelIndicators,
                  dimension.key,
                  indicator.key,
                );
                const indicatorScope = `indicator:${dimension.key}:${indicator.key}`;
                const levelError = (
                  form.formState.errors.pestelIndicators?.[dimension.key] as
                    | Record<string, { level?: { message?: string } } | undefined>
                    | undefined
                )?.[indicator.key]?.level?.message;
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
                            updatePestelIndicator(form, dimension.key, indicator.key, {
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
                              updatePestelIndicator(form, dimension.key, indicator.key, {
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
                          <p className="text-sm font-medium leading-label">
                            وضعیت نسبت به حالت نرمال
                          </p>
                          <div className="mt-2">
                            <PestelLevelButtons
                              indicator={indicator}
                              value={item.level}
                              onChange={(level) =>
                                updatePestelIndicator(form, dimension.key, indicator.key, {
                                  level,
                                  sourceType: "manual",
                                  updatedAtUtc: utcNowIso(),
                                })
                              }
                            />
                          </div>
                          {levelError ? (
                            <p className="mt-1 text-sm text-destructive">{levelError}</p>
                          ) : null}
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-label">یادداشت اختیاری</p>
                          <Textarea
                            className="mt-2"
                            rows={2}
                            value={item.note}
                            onChange={(event) =>
                              updatePestelIndicator(form, dimension.key, indicator.key, {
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
                name={dimension.key}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>جمع‌بندی {dimension.title}</FormLabel>
                    <FormDescription>توضیح تکمیلی اختیاری برای این بُعد</FormDescription>
                    <FormControl>
                      <Textarea
                        rows={3}
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        value={typeof field.value === "string" ? field.value : ""}
                        onChange={field.onChange}
                      />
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
