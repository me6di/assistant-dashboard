"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { IndicatorDefinition } from "@/components/profile/indicator-definition";
import { PestelWebReportDialog } from "@/components/profile/pestel-web-report-dialog";
import { MicroSourceBadge, MicroSourceLinks } from "@/components/micro/micro-source-badge";
import { VanWestendorpRange } from "@/components/micro/van-westendorp-range";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useServerAction } from "@/hooks/use-server-action";
import {
  extractMicroFromWebReports,
  runMicroAiResearch,
  saveMicroEnvironment,
  type MicroResearchSuggestion,
} from "@/lib/actions/micro-actions";
import { utcNowIso } from "@/lib/dates";
import {
  ansoffPriorities,
  ansoffPriorityLabels,
  enabledMicroModelCount,
  formatMicroNumberFa,
  microEnvironmentFormSchema,
  microIndicatorGroups,
  microItemMatchesQuery,
  microLevelLabels,
  microLevels,
  microModels,
  microQuestionSections,
  plcStageLabels,
  plcStages,
  readMicroIndicatorForm,
  readMicroQuestionForm,
  selectedMicroIndicatorCount,
  selectedMicroQuestionCount,
  type AnsoffPriority,
  type MicroEnvironmentForm,
  type MicroIndicatorForm,
  type MicroIndicatorGroupKey,
  type MicroModelsForm,
  type MicroQuestionForm,
  type MicroQuestionSectionKey,
  type PlcStage,
} from "@/lib/micro-framework";
import { cn } from "@/lib/utils";

type EditorTab = "questions" | "indicators" | "models";

function LevelButtons({
  value,
  onChange,
}: {
  value: number;
  onChange: (level: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {microLevels.map((level) => {
        const selected = value === level;
        return (
          <button
            key={level}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(selected ? 0 : level)}
            className={cn(
              "rounded-md border px-3 py-2 text-sm font-semibold leading-label tabular-nums transition-colors duration-(--duration-fast) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80",
            )}
          >
            {formatMicroNumberFa(level)} · {microLevelLabels[level]}
          </button>
        );
      })}
    </div>
  );
}

export function MicroEnvironmentEditor({ initialForm }: { initialForm: MicroEnvironmentForm }) {
  const router = useRouter();
  const { pending, error, run } = useServerAction();
  const [tab, setTab] = useState<EditorTab>("questions");
  const [form, setForm] = useState<MicroEnvironmentForm>(initialForm);
  const [query, setQuery] = useState("");
  const [pendingScope, setPendingScope] = useState<string | null>(null);
  const [researchMessage, setResearchMessage] = useState<string | null>(null);
  const [dialogScope, setDialogScope] = useState<{
    title: string;
    target: "questions" | "indicators";
    keys: string[];
  } | null>(null);

  const busy = pending || pendingScope !== null;
  const contextReady = form.country.trim().length > 0 && form.industry.trim().length > 0;
  const questionCount = selectedMicroQuestionCount(form.questions);
  const indicatorCount = selectedMicroIndicatorCount(form.indicators);
  const modelCount = enabledMicroModelCount(form.models);

  const questionMatchCount = microQuestionSections.reduce(
    (count, section) =>
      count + section.questions.filter((item) => microItemMatchesQuery(item, query)).length,
    0,
  );
  const indicatorMatchCount = microIndicatorGroups.reduce(
    (count, group) =>
      count + group.indicators.filter((item) => microItemMatchesQuery(item, query)).length,
    0,
  );
  const modelMatchCount = microModels.filter((item) =>
    microItemMatchesQuery(
      {
        key: item.key,
        title: item.title,
        englishTitle: item.englishTitle,
        definitionAndRole: item.definitionAndRole,
      },
      query,
    ),
  ).length;

  function updateQuestion(
    section: MicroQuestionSectionKey,
    key: string,
    patch: Partial<MicroQuestionForm>,
  ) {
    setForm((current) => ({
      ...current,
      questions: {
        ...current.questions,
        [section]: {
          ...current.questions[section],
          [key]: { ...readMicroQuestionForm(current.questions, section, key), ...patch },
        },
      },
    }));
  }

  function updateIndicator(
    group: MicroIndicatorGroupKey,
    key: string,
    patch: Partial<MicroIndicatorForm>,
  ) {
    setForm((current) => ({
      ...current,
      indicators: {
        ...current.indicators,
        [group]: {
          ...current.indicators[group],
          [key]: { ...readMicroIndicatorForm(current.indicators, group, key), ...patch },
        },
      },
    }));
  }

  function updateModel<K extends keyof MicroModelsForm>(key: K, patch: Partial<MicroModelsForm[K]>) {
    setForm((current) => ({
      ...current,
      models: {
        ...current.models,
        [key]: { ...current.models[key], ...patch },
      },
    }));
  }

  function selectedQuestionKeys(section?: MicroQuestionSectionKey): string[] {
    const keys: string[] = [];
    for (const group of microQuestionSections) {
      if (section && group.key !== section) continue;
      for (const question of group.questions) {
        if (readMicroQuestionForm(form.questions, group.key, question.key).selected) {
          keys.push(question.key);
        }
      }
    }
    return keys;
  }

  function selectedIndicatorKeys(groupKey?: MicroIndicatorGroupKey): string[] {
    const keys: string[] = [];
    for (const group of microIndicatorGroups) {
      if (groupKey && group.key !== groupKey) continue;
      for (const indicator of group.indicators) {
        if (readMicroIndicatorForm(form.indicators, group.key, indicator.key).selected) {
          keys.push(indicator.key);
        }
      }
    }
    return keys;
  }

  function applySuggestions(results: MicroResearchSuggestion[]) {
    setForm((current) => {
      const next = structuredClone(current);
      for (const result of results) {
        if (result.target === "questions" && result.section) {
          const item = readMicroQuestionForm(next.questions, result.section, result.key);
          next.questions[result.section][result.key] = {
            ...item,
            selected: true,
            level: result.level,
            answer: result.answer ?? item.answer,
            sourceType: result.sourceType,
            sourceUrls: result.sourceUrls,
            sourceNote: result.sourceNote,
            updatedAtUtc: result.updatedAtUtc,
          };
        }
        if (result.target === "indicators" && result.group) {
          const item = readMicroIndicatorForm(next.indicators, result.group, result.key);
          next.indicators[result.group][result.key] = {
            ...item,
            selected: true,
            level: result.level,
            value: result.value ?? item.value,
            note: result.note ?? item.note,
            sourceType: result.sourceType,
            sourceUrls: result.sourceUrls,
            sourceNote: result.sourceNote,
            updatedAtUtc: result.updatedAtUtc,
          };
        }
      }
      return next;
    });
  }

  async function runResearch(
    scope: string,
    target: "questions" | "indicators",
    keys: string[],
  ) {
    if (keys.length === 0) {
      setResearchMessage("ابتدا حداقل یک مورد را انتخاب کنید.");
      return;
    }
    if (!contextReady) {
      setResearchMessage("کشور مورد نظر و نوع صنعت را مشخص کنید.");
      return;
    }
    setPendingScope(scope);
    setResearchMessage(null);
    try {
      const result = await runMicroAiResearch({
        country: form.country.trim(),
        industry: form.industry.trim(),
        target,
        keys,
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
          : "نتیجه دیپ ریسرچ روی موارد انتخاب‌شده نشست. در صورت نیاز ویرایش کنید و ذخیره کنید.",
      );
    } catch {
      setResearchMessage("دیپ ریسرچ انجام نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setPendingScope(null);
    }
  }

  async function runWebExtract(
    target: "questions" | "indicators",
    keys: string[],
    urls: string[],
    reportText: string,
  ) {
    if (keys.length === 0) {
      setResearchMessage("ابتدا حداقل یک مورد را انتخاب کنید.");
      return;
    }
    if (!contextReady) {
      setResearchMessage("کشور مورد نظر و نوع صنعت را مشخص کنید.");
      return;
    }
    setPendingScope("web");
    setResearchMessage(null);
    try {
      const result = await extractMicroFromWebReports({
        country: form.country.trim(),
        industry: form.industry.trim(),
        target,
        keys,
        urls,
        reportText,
      });
      if (!result.ok) {
        setResearchMessage(result.message);
        return;
      }
      applySuggestions(result.results);
      setDialogScope(null);
      const warning = result.warnings.length > 0 ? ` هشدار: ${result.warnings.join(" ")}` : "";
      setResearchMessage(
        `نتیجه گزارش سایت روی موارد انتخاب‌شده نشست.${warning} در صورت نیاز ویرایش کنید و ذخیره کنید.`,
      );
    } catch {
      setResearchMessage("استخراج از گزارش سایت انجام نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setPendingScope(null);
    }
  }

  const dialogTitle = useMemo(() => dialogScope?.title ?? "", [dialogScope]);

  function onSave() {
    const parsed = microEnvironmentFormSchema.safeParse(form);
    if (!parsed.success) {
      setResearchMessage(parsed.error.issues[0]?.message ?? "اطلاعات فرم معتبر نیست.");
      return;
    }
    run(
      () => saveMicroEnvironment(parsed.data),
      () => {
        router.push("/micro-environment");
      },
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <div className="rounded-lg border border-border bg-background p-card">
        <h2 className="text-base font-semibold leading-section">بافت تحلیل خرد</h2>
        <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
          کشور و صنعت مبنای دیپ ریسرچ و استخراج از گزارش هستند.
        </p>
        <div className="mt-field grid gap-field sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">کشور مورد نظر</span>
            <Input
              value={form.country}
              onChange={(event) => setForm((current) => ({ ...current, country: event.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">نوع صنعت</span>
            <Input
              value={form.industry}
              onChange={(event) =>
                setForm((current) => ({ ...current, industry: event.target.value }))
              }
            />
          </label>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as EditorTab)}>
        <TabsList>
          <TabsTrigger value="questions">سوالات کلیدی</TabsTrigger>
          <TabsTrigger value="indicators">شاخص‌های محیط خرد</TabsTrigger>
          <TabsTrigger value="models">مدل‌های تحلیلی کاربردی</TabsTrigger>
        </TabsList>

        <div className="flex flex-col gap-2">
          <label htmlFor="micro-search" className="text-sm font-medium leading-label">
            جستجوی فارسی
          </label>
          <Input
            id="micro-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="مثلاً مشتری، سهم بازار یا SWOT"
            autoComplete="off"
          />
          <p className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
            {tab === "questions"
              ? `${formatMicroNumberFa(questionCount)} سوال انتخاب‌شده`
              : tab === "indicators"
                ? `${formatMicroNumberFa(indicatorCount)} شاخص انتخاب‌شده`
                : `${formatMicroNumberFa(modelCount)} مدل فعال`}
            {query.trim()
              ? ` · ${formatMicroNumberFa(
                  tab === "questions"
                    ? questionMatchCount
                    : tab === "indicators"
                      ? indicatorMatchCount
                      : modelMatchCount,
                )} مورد مطابق جستجو`
              : ""}
          </p>
        </div>

        {researchMessage ? (
          <p className="text-sm leading-body text-muted-foreground">{researchMessage}</p>
        ) : null}
        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        <TabsContent value="questions" className="flex flex-col gap-field">
          {microQuestionSections.map((section, index) => {
            const visible = section.questions.filter((item) => microItemMatchesQuery(item, query));
            if (query.trim() && visible.length === 0) return null;
            const selectedCount = section.questions.filter(
              (question) => readMicroQuestionForm(form.questions, section.key, question.key).selected,
            ).length;
            const scope = `section:${section.key}`;
            return (
              <details
                key={section.key}
                className="rounded-lg border border-border bg-background p-card"
                open={Boolean(query.trim()) || index === 0}
              >
                <summary className="cursor-pointer text-base font-semibold leading-section">
                  <span className="inline-flex flex-wrap items-baseline gap-2">
                    {section.title}
                    <span className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
                      {formatMicroNumberFa(selectedCount)} از{" "}
                      {formatMicroNumberFa(section.questions.length)} انتخاب‌شده
                    </span>
                  </span>
                </summary>
                <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
                  {section.hint}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy || selectedCount === 0}
                    onClick={() => void runResearch(scope, "questions", selectedQuestionKeys(section.key))}
                  >
                    {pendingScope === scope ? "در حال دیپ ریسرچ…" : "دیپ ریسرچ هوش مصنوعی این بخش"}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy || selectedCount === 0}
                    onClick={() =>
                      setDialogScope({
                        title: `سوالات انتخاب‌شده بخش ${section.title}.`,
                        target: "questions",
                        keys: selectedQuestionKeys(section.key),
                      })
                    }
                  >
                    استخراج از لینک/گزارش سایت این بخش
                  </Button>
                </div>
                <div className="mt-field flex flex-col gap-field">
                  {visible.map((question) => {
                    const item = readMicroQuestionForm(form.questions, section.key, question.key);
                    const itemScope = `question:${question.key}`;
                    return (
                      <div
                        key={question.key}
                        className="flex flex-col gap-2 rounded-md border border-border p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <label className="flex min-w-0 flex-1 items-start gap-2">
                            <input
                              type="checkbox"
                              className="mt-1 size-4 shrink-0 rounded-sm border-input accent-primary"
                              checked={item.selected}
                              onChange={(event) =>
                                updateQuestion(section.key, question.key, {
                                  selected: event.target.checked,
                                  sourceType: event.target.checked ? item.sourceType : "manual",
                                })
                              }
                            />
                            <span className="text-sm font-medium leading-label">{question.title}</span>
                          </label>
                          <div className="flex items-center gap-2">
                            {item.selected ? <MicroSourceBadge sourceType={item.sourceType} /> : null}
                            {question.definitionAndRole ? (
                              <IndicatorDefinition
                                title={question.title}
                                englishTitle={question.englishTitle}
                                definition={question.definitionAndRole}
                              />
                            ) : null}
                          </div>
                        </div>
                        {item.selected ? (
                          <>
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="secondary"
                                disabled={busy}
                                onClick={() =>
                                  updateQuestion(section.key, question.key, {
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
                                disabled={busy}
                                onClick={() => void runResearch(itemScope, "questions", [question.key])}
                              >
                                {pendingScope === itemScope
                                  ? "در حال دیپ ریسرچ…"
                                  : "دیپ ریسرچ هوش مصنوعی"}
                              </Button>
                              <Button
                                type="button"
                                variant="secondary"
                                disabled={busy}
                                onClick={() =>
                                  setDialogScope({
                                    title: `سوال ${question.title}.`,
                                    target: "questions",
                                    keys: [question.key],
                                  })
                                }
                              >
                                استخراج از لینک/گزارش سایت
                              </Button>
                            </div>
                            <div>
                              <p className="text-sm font-medium leading-label">وضعیت ارزیابی / آمادگی</p>
                              <div className="mt-2">
                                <LevelButtons
                                  value={item.level}
                                  onChange={(level) =>
                                    updateQuestion(section.key, question.key, {
                                      level,
                                      sourceType: "manual",
                                      updatedAtUtc: utcNowIso(),
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium leading-label">پاسخ / یافته</p>
                              <Textarea
                                className="mt-2"
                                rows={3}
                                value={item.answer}
                                onChange={(event) =>
                                  updateQuestion(section.key, question.key, {
                                    answer: event.target.value,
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
                            <MicroSourceLinks urls={item.sourceUrls} />
                          </>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </TabsContent>

        <TabsContent value="indicators" className="flex flex-col gap-field">
          {microIndicatorGroups.map((group, index) => {
            const visible = group.indicators.filter((item) => microItemMatchesQuery(item, query));
            if (query.trim() && visible.length === 0) return null;
            const selectedCount = group.indicators.filter(
              (indicator) =>
                readMicroIndicatorForm(form.indicators, group.key, indicator.key).selected,
            ).length;
            const scope = `group:${group.key}`;
            return (
              <details
                key={group.key}
                className="rounded-lg border border-border bg-background p-card"
                open={Boolean(query.trim()) || index === 0}
              >
                <summary className="cursor-pointer text-base font-semibold leading-section">
                  <span className="inline-flex flex-wrap items-baseline gap-2">
                    {group.title}
                    <span className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
                      {formatMicroNumberFa(selectedCount)} از{" "}
                      {formatMicroNumberFa(group.indicators.length)} انتخاب‌شده
                    </span>
                  </span>
                </summary>
                <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
                  {group.hint}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy || selectedCount === 0}
                    onClick={() =>
                      void runResearch(scope, "indicators", selectedIndicatorKeys(group.key))
                    }
                  >
                    {pendingScope === scope ? "در حال دیپ ریسرچ…" : "دیپ ریسرچ هوش مصنوعی این گروه"}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy || selectedCount === 0}
                    onClick={() =>
                      setDialogScope({
                        title: `شاخص‌های انتخاب‌شده ${group.title}.`,
                        target: "indicators",
                        keys: selectedIndicatorKeys(group.key),
                      })
                    }
                  >
                    استخراج از لینک/گزارش سایت این گروه
                  </Button>
                </div>
                <div className="mt-field flex flex-col gap-field">
                  {visible.map((indicator) => {
                    const item = readMicroIndicatorForm(form.indicators, group.key, indicator.key);
                    const itemScope = `indicator:${indicator.key}`;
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
                                updateIndicator(group.key, indicator.key, {
                                  selected: event.target.checked,
                                  sourceType: event.target.checked ? item.sourceType : "manual",
                                })
                              }
                            />
                            <span className="text-sm font-medium leading-label">{indicator.title}</span>
                          </label>
                          <div className="flex items-center gap-2">
                            {item.selected ? <MicroSourceBadge sourceType={item.sourceType} /> : null}
                            {indicator.definitionAndRole ? (
                              <IndicatorDefinition
                                title={indicator.title}
                                englishTitle={indicator.englishTitle}
                                definition={indicator.definitionAndRole}
                              />
                            ) : null}
                          </div>
                        </div>
                        {item.selected ? (
                          <>
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="secondary"
                                disabled={busy}
                                onClick={() =>
                                  updateIndicator(group.key, indicator.key, {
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
                                disabled={busy}
                                onClick={() =>
                                  void runResearch(itemScope, "indicators", [indicator.key])
                                }
                              >
                                {pendingScope === itemScope
                                  ? "در حال دیپ ریسرچ…"
                                  : "دیپ ریسرچ هوش مصنوعی"}
                              </Button>
                              <Button
                                type="button"
                                variant="secondary"
                                disabled={busy}
                                onClick={() =>
                                  setDialogScope({
                                    title: `شاخص ${indicator.title}.`,
                                    target: "indicators",
                                    keys: [indicator.key],
                                  })
                                }
                              >
                                استخراج از لینک/گزارش سایت
                              </Button>
                            </div>
                            <div>
                              <p className="text-sm font-medium leading-label">مقدار عددی یا متنی</p>
                              <Input
                                className="mt-2"
                                value={item.value}
                                onChange={(event) =>
                                  updateIndicator(group.key, indicator.key, {
                                    value: event.target.value,
                                    sourceType: "manual",
                                    updatedAtUtc: utcNowIso(),
                                  })
                                }
                              />
                            </div>
                            <div>
                              <p className="text-sm font-medium leading-label">
                                سطح وضعیت نسبت به حالت نرمال
                              </p>
                              <div className="mt-2">
                                <LevelButtons
                                  value={item.level}
                                  onChange={(level) =>
                                    updateIndicator(group.key, indicator.key, {
                                      level,
                                      sourceType: "manual",
                                      updatedAtUtc: utcNowIso(),
                                    })
                                  }
                                />
                              </div>
                            </div>
                            <div>
                              <p className="text-sm font-medium leading-label">یادداشت</p>
                              <Textarea
                                className="mt-2"
                                rows={2}
                                value={item.note}
                                onChange={(event) =>
                                  updateIndicator(group.key, indicator.key, {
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
                            <MicroSourceLinks urls={item.sourceUrls} />
                          </>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </details>
            );
          })}
        </TabsContent>

        <TabsContent value="models" className="flex flex-col gap-field">
          {microModels
            .filter((model) =>
              microItemMatchesQuery(
                {
                  key: model.key,
                  title: model.title,
                  englishTitle: model.englishTitle,
                  definitionAndRole: model.definitionAndRole,
                },
                query,
              ),
            )
            .map((model) => {
              const item = form.models[model.key];
              return (
                <div key={model.key} className="rounded-lg border border-border bg-background p-card">
                  <div className="flex items-start justify-between gap-2">
                    <label className="flex min-w-0 flex-1 items-start gap-2">
                      <input
                        type="checkbox"
                        className="mt-1 size-4 shrink-0 rounded-sm border-input accent-primary"
                        checked={item.enabled}
                        onChange={(event) =>
                          updateModel(model.key, {
                            enabled: event.target.checked,
                            sourceType: event.target.checked ? item.sourceType : "manual",
                            updatedAtUtc: utcNowIso(),
                          } as Partial<MicroModelsForm[typeof model.key]>)
                        }
                      />
                      <span className="text-sm font-medium leading-label">{model.title}</span>
                    </label>
                    <div className="flex items-center gap-2">
                      {item.enabled ? <MicroSourceBadge sourceType={item.sourceType} /> : null}
                      <IndicatorDefinition
                        title={model.title}
                        englishTitle={model.englishTitle}
                        definition={model.definitionAndRole}
                      />
                    </div>
                  </div>
                  {item.enabled ? (
                    <div className="mt-field">
                      <ModelFields
                        modelKey={model.key}
                        form={form.models}
                        onChange={updateModel}
                      />
                    </div>
                  ) : null}
                </div>
              );
            })}
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button type="button" disabled={busy} onClick={onSave}>
          {pending ? "در حال ذخیره…" : "ذخیره محیط خرد"}
        </Button>
      </div>

      <PestelWebReportDialog
        open={dialogScope !== null}
        pending={pendingScope === "web"}
        title={dialogTitle}
        onOpenChange={(open) => {
          if (!open && pendingScope !== "web") setDialogScope(null);
        }}
        onSubmit={({ urls, reportText }) => {
          if (!dialogScope) return;
          void runWebExtract(dialogScope.target, dialogScope.keys, urls, reportText);
        }}
      />
    </div>
  );
}

function ModelFields({
  modelKey,
  form,
  onChange,
}: {
  modelKey: keyof MicroModelsForm;
  form: MicroModelsForm;
  onChange: <K extends keyof MicroModelsForm>(key: K, patch: Partial<MicroModelsForm[K]>) => void;
}) {
  if (modelKey === "four_p_four_c") {
    const item = form.four_p_four_c;
    return (
      <div className="grid gap-field sm:grid-cols-2">
        {(
          [
            ["product", "محصول"],
            ["customerNeed", "نیاز مشتری"],
            ["price", "قیمت"],
            ["customerCost", "هزینه مشتری"],
            ["place", "مکان"],
            ["convenience", "راحتی دسترسی"],
            ["promotion", "ترویج"],
            ["communication", "ارتباطات"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">{label}</span>
            <Textarea
              rows={3}
              value={item[key]}
              onChange={(event) => onChange("four_p_four_c", { [key]: event.target.value })}
            />
          </label>
        ))}
      </div>
    );
  }
  if (modelKey === "swot") {
    const item = form.swot;
    return (
      <div className="grid gap-field sm:grid-cols-2">
        {(
          [
            ["strengths", "نقاط قوت"],
            ["weaknesses", "نقاط ضعف"],
            ["opportunities", "فرصت‌ها"],
            ["threats", "تهدیدها"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">{label}</span>
            <Textarea
              rows={3}
              value={item[key]}
              onChange={(event) => onChange("swot", { [key]: event.target.value })}
            />
          </label>
        ))}
      </div>
    );
  }
  if (modelKey === "ansoff") {
    const item = form.ansoff;
    const rows = [
      ["marketPenetration", "نفوذ در بازار"],
      ["productDevelopment", "توسعه محصول"],
      ["marketDevelopment", "توسعه بازار"],
      ["diversification", "تنوع‌بخشی"],
    ] as const;
    return (
      <div className="flex flex-col gap-field">
        {rows.map(([prefix, label]) => {
          const priorityKey = `${prefix}Priority` as const;
          const noteKey = `${prefix}Note` as const;
          return (
            <div key={prefix} className="grid gap-field sm:grid-cols-[12rem_1fr]">
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium leading-label">{label}</span>
                <Select
                  value={item[priorityKey]}
                  onChange={(event) =>
                    onChange("ansoff", {
                      [priorityKey]: event.target.value as AnsoffPriority,
                    })
                  }
                >
                  {ansoffPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {ansoffPriorityLabels[priority]}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-sm font-medium leading-label">یادداشت</span>
                <Textarea
                  rows={2}
                  value={item[noteKey]}
                  onChange={(event) => onChange("ansoff", { [noteKey]: event.target.value })}
                />
              </label>
            </div>
          );
        })}
      </div>
    );
  }
  if (modelKey === "bcg") {
    const item = form.bcg;
    return (
      <div className="flex flex-col gap-field">
        {item.products.map((product, index) => (
          <div key={index} className="grid gap-2 rounded-md border border-border p-3 sm:grid-cols-4">
            <Input
              placeholder="نام محصول یا خط"
              value={product.name}
              onChange={(event) => {
                const products = item.products.map((row, rowIndex) =>
                  rowIndex === index ? { ...row, name: event.target.value } : row,
                );
                onChange("bcg", { products });
              }}
            />
            <Input
              placeholder="رشد بازار ٪"
              value={product.marketGrowth}
              onChange={(event) => {
                const products = item.products.map((row, rowIndex) =>
                  rowIndex === index ? { ...row, marketGrowth: event.target.value } : row,
                );
                onChange("bcg", { products });
              }}
            />
            <Input
              placeholder="سهم نسبی"
              value={product.relativeShare}
              onChange={(event) => {
                const products = item.products.map((row, rowIndex) =>
                  rowIndex === index ? { ...row, relativeShare: event.target.value } : row,
                );
                onChange("bcg", { products });
              }}
            />
            <Input
              placeholder="یادداشت"
              value={product.note}
              onChange={(event) => {
                const products = item.products.map((row, rowIndex) =>
                  rowIndex === index ? { ...row, note: event.target.value } : row,
                );
                onChange("bcg", { products });
              }}
            />
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          onClick={() =>
            onChange("bcg", {
              products: [...item.products, { name: "", marketGrowth: "", relativeShare: "", note: "" }],
            })
          }
        >
          افزودن محصول
        </Button>
      </div>
    );
  }
  if (modelKey === "product_layers_fab_kano") {
    const item = form.product_layers_fab_kano;
    return (
      <div className="grid gap-field sm:grid-cols-2">
        {(
          [
            ["core", "لایه هسته"],
            ["expected", "لایه مورد انتظار"],
            ["augmented", "لایه افزوده"],
            ["feature", "ویژگی"],
            ["advantage", "مزیت"],
            ["benefit", "منفعت"],
            ["threshold", "ویژگی آستانه‌ای"],
            ["performance", "ویژگی عملکردی"],
            ["excitement", "ویژگی انگیزشی"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">{label}</span>
            <Textarea
              rows={2}
              value={item[key]}
              onChange={(event) =>
                onChange("product_layers_fab_kano", { [key]: event.target.value })
              }
            />
          </label>
        ))}
      </div>
    );
  }
  if (modelKey === "plc") {
    const item = form.plc;
    return (
      <div className="flex flex-col gap-field">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium leading-label">مرحله فعلی</span>
          <Select
            value={item.stage}
            onChange={(event) => onChange("plc", { stage: event.target.value as PlcStage })}
          >
            {plcStages.map((stage) => (
              <option key={stage} value={stage}>
                {plcStageLabels[stage]}
              </option>
            ))}
          </Select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium leading-label">استراتژی متناسب</span>
          <Textarea
            rows={3}
            value={item.strategy}
            onChange={(event) => onChange("plc", { strategy: event.target.value })}
          />
        </label>
      </div>
    );
  }
  if (modelKey === "value_chain") {
    const item = form.value_chain;
    return (
      <div className="grid gap-field sm:grid-cols-2">
        {(
          [
            ["inbound", "تدارکات داخلی"],
            ["operations", "عملیات"],
            ["outbound", "تدارکات خارجی"],
            ["marketingSales", "بازاریابی و فروش"],
            ["service", "خدمات"],
            ["infrastructure", "زیرساخت"],
            ["hr", "منابع انسانی"],
            ["technology", "توسعه فناوری"],
            ["procurement", "تأمین"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">{label}</span>
            <Textarea
              rows={2}
              value={item[key]}
              onChange={(event) => onChange("value_chain", { [key]: event.target.value })}
            />
          </label>
        ))}
      </div>
    );
  }
  if (modelKey === "positioning") {
    const item = form.positioning;
    return (
      <div className="flex flex-col gap-field">
        {(
          [
            ["demographic", "بخش‌بندی جمعیت‌شناختی"],
            ["geographic", "بخش‌بندی جغرافیایی"],
            ["psychographic", "بخش‌بندی روان‌شناختی"],
            ["behavioral", "بخش‌بندی رفتاری"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">{label}</span>
            <Textarea
              rows={2}
              value={item[key]}
              onChange={(event) => onChange("positioning", { [key]: event.target.value })}
            />
          </label>
        ))}
        <div className="grid gap-field sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">امتیاز قیمت برند ما (۱ تا ۱۰)</span>
            <Input
              value={item.ourPriceScore}
              onChange={(event) => onChange("positioning", { ourPriceScore: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium leading-label">امتیاز کیفیت برند ما (۱ تا ۱۰)</span>
            <Input
              value={item.ourQualityScore}
              onChange={(event) => onChange("positioning", { ourQualityScore: event.target.value })}
            />
          </label>
        </div>
        {item.competitors.map((competitor, index) => (
          <div key={index} className="grid gap-2 sm:grid-cols-3">
            <Input
              placeholder="نام رقیب"
              value={competitor.name}
              onChange={(event) => {
                const competitors = item.competitors.map((row, rowIndex) =>
                  rowIndex === index ? { ...row, name: event.target.value } : row,
                );
                onChange("positioning", { competitors });
              }}
            />
            <Input
              placeholder="امتیاز قیمت"
              value={competitor.priceScore}
              onChange={(event) => {
                const competitors = item.competitors.map((row, rowIndex) =>
                  rowIndex === index ? { ...row, priceScore: event.target.value } : row,
                );
                onChange("positioning", { competitors });
              }}
            />
            <Input
              placeholder="امتیاز کیفیت"
              value={competitor.qualityScore}
              onChange={(event) => {
                const competitors = item.competitors.map((row, rowIndex) =>
                  rowIndex === index ? { ...row, qualityScore: event.target.value } : row,
                );
                onChange("positioning", { competitors });
              }}
            />
          </div>
        ))}
        <Button
          type="button"
          variant="secondary"
          onClick={() =>
            onChange("positioning", {
              competitors: [...item.competitors, { name: "", priceScore: "", qualityScore: "" }],
            })
          }
        >
          افزودن رقیب
        </Button>
      </div>
    );
  }
  if (modelKey === "van_westendorp") {
    const item = form.van_westendorp;
    return (
      <div className="flex flex-col gap-field">
        <div className="grid gap-field sm:grid-cols-2">
          {(
            [
              ["tooCheap", "خیلی ارزان"],
              ["cheap", "ارزان / به‌صرفه"],
              ["expensive", "گران"],
              ["tooExpensive", "خیلی گران"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex flex-col gap-1">
              <span className="text-sm font-medium leading-label">{label}</span>
              <Input
                value={item[key]}
                onChange={(event) => onChange("van_westendorp", { [key]: event.target.value })}
              />
            </label>
          ))}
        </div>
        <VanWestendorpRange
          tooCheap={item.tooCheap}
          cheap={item.cheap}
          expensive={item.expensive}
          tooExpensive={item.tooExpensive}
        />
      </div>
    );
  }
  const item = form.five_m_aida;
  return (
    <div className="flex flex-col gap-field">
      {(
        [
          ["mission", "هدف"],
          ["money", "بودجه"],
          ["message", "پیام"],
          ["media", "رسانه"],
          ["measure", "سنجش"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="flex flex-col gap-1">
          <span className="text-sm font-medium leading-label">{label}</span>
          <Textarea
            rows={2}
            value={item[key]}
            onChange={(event) => onChange("five_m_aida", { [key]: event.target.value })}
          />
        </label>
      ))}
      {(
        [
          ["awareness", "آگاهی"],
          ["interest", "علاقه"],
          ["desire", "تمایل"],
          ["action", "اقدام"],
        ] as const
      ).map(([key, label]) => (
        <div key={key}>
          <p className="text-sm font-medium leading-label">{label}</p>
          <div className="mt-2">
            <LevelButtons
              value={item[key]}
              onChange={(level) => onChange("five_m_aida", { [key]: level })}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
