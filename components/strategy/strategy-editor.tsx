"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { IndicatorDefinition } from "@/components/profile/indicator-definition";
import { PestelWebReportDialog } from "@/components/profile/pestel-web-report-dialog";
import { StrategySourceBadge } from "@/components/strategy/strategy-source-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useServerAction } from "@/hooks/use-server-action";
import {
  extractStrategyFromWebReports,
  runStrategyAiSynthesis,
  saveStrategyProfile,
} from "@/lib/actions/strategy-actions";
import {
  applyStrategySuggestion,
  bcgQuadrantLabels,
  bcgQuadrants,
  calculateSpace,
  competitiveRoleLabels,
  competitiveRoles,
  coverageApproachLabels,
  coverageApproaches,
  coveragePatternLabels,
  coveragePatterns,
  defensiveTacticLabels,
  defensiveTactics,
  deliberateEmergentLabels,
  fivePCatalog,
  fivePKeys,
  formatStrategyNumberFa,
  genericDirectionLabels,
  genericDirections,
  gsmGrowthLabels,
  gsmGrowthRates,
  gsmPositionLabels,
  gsmPositions,
  mintzbergSchoolGroups,
  mintzbergSchools,
  offensiveTacticLabels,
  offensiveTactics,
  planningLevelLabels,
  planningLevels,
  pvpAverage,
  rankSegments,
  resolveIeScores,
  segmentationCriteria,
  spaceDimensionHints,
  spaceDimensionLabels,
  spaceDimensions,
  spaceFactors,
  strategyClockCatalog,
  strategyClockPositions,
  strategyFormSchema,
  strategyItemMatchesQuery,
  strategyTools,
  timeHorizonLabels,
  timeHorizons,
  valuePriceLabels,
  valuePricePositions,
  weightedSegmentScore,
  type BcgQuadrant,
  type SegmentationCriterionKey,
  type StrategyForm,
  type StrategySectionKey,
  type StrategyToolKey,
} from "@/lib/strategy-module-framework";

function newSegmentId() {
  return crypto.randomUUID();
}

function emptyScores(): Record<SegmentationCriterionKey, number> {
  return Object.fromEntries(segmentationCriteria.map((item) => [item.key, 0])) as Record<
    SegmentationCriterionKey,
    number
  >;
}

export function StrategyEditor({ initialForm }: { initialForm: StrategyForm }) {
  const router = useRouter();
  const { pending, error, run } = useServerAction();
  const [tab, setTab] = useState<StrategySectionKey>("foundations_stp");
  const [form, setForm] = useState<StrategyForm>(initialForm);
  const [query, setQuery] = useState("");
  const [aiPending, setAiPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const busy = pending || aiPending;
  const ranked = rankSegments(form.segments);
  const spacePreview = calculateSpace({
    fs: form.space.factors.fs.filter((item) => item.selected && item.score >= 1).map((item) => ({ key: item.key, score: item.score })),
    is: form.space.factors.is.filter((item) => item.selected && item.score >= 1).map((item) => ({ key: item.key, score: item.score })),
    es: form.space.factors.es.filter((item) => item.selected && item.score <= -1).map((item) => ({ key: item.key, score: item.score })),
    ca: form.space.factors.ca.filter((item) => item.selected && item.score <= -1).map((item) => ({ key: item.key, score: item.score })),
  });
  const iePreview = resolveIeScores({
    ifeScore: form.ie.ifeScore.trim() ? Number(form.ie.ifeScore) : null,
    efeScore: form.ie.efeScore.trim() ? Number(form.ie.efeScore) : null,
    ifeFactors: form.ie.ifeFactors,
    efeFactors: form.ie.efeFactors,
  });

  const visibleTools = useMemo(
    () =>
      strategyTools.filter(
        (tool) => tool.section === tab && strategyItemMatchesQuery(tool, query),
      ),
    [query, tab],
  );

  function toggleTool(key: StrategyToolKey, selected: boolean) {
    setForm((current) => ({
      ...current,
      enabledTools: { ...current.enabledTools, [key]: selected },
    }));
  }

  async function runAi() {
    setAiPending(true);
    setMessage(null);
    try {
      const result = await runStrategyAiSynthesis();
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setForm((current) => applyStrategySuggestion(current, result.suggestion));
      const warning = result.warnings[0];
      setMessage(
        warning
          ? `پیشنهاد هوشمند روی فرم نشست. ${warning} بررسی کنید و ذخیره کنید.`
          : "پیشنهاد هوشمند روی فرم نشست. بررسی کنید و ذخیره کنید.",
      );
    } catch {
      setMessage("پیشنهاد هوشمند انجام نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setAiPending(false);
    }
  }

  async function runExtract(urls: string[], reportText: string) {
    setAiPending(true);
    setMessage(null);
    try {
      const result = await extractStrategyFromWebReports({ urls, reportText });
      if (!result.ok) {
        setMessage(result.message);
        return;
      }
      setForm((current) => applyStrategySuggestion(current, result.suggestion));
      setDialogOpen(false);
      const warning = result.warnings.length > 0 ? ` هشدار: ${result.warnings.join(" ")}` : "";
      setMessage(`پیشنهاد گزارش روی فرم نشست.${warning} بررسی کنید و ذخیره کنید.`);
    } catch {
      setMessage("استخراج از گزارش انجام نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setAiPending(false);
    }
  }

  function onSave() {
    const parsed = strategyFormSchema.safeParse(form);
    if (!parsed.success) {
      setMessage(parsed.error.issues[0]?.message ?? "اطلاعات فرم معتبر نیست.");
      return;
    }
    run(
      () => saveStrategyProfile(parsed.data),
      () => {
        router.push("/strategy");
      },
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-field">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="جستجوی سریع فارسی در ابزارها و مکاتب"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={runAi} disabled={busy}>
            {aiPending ? "در حال پیشنهاد…" : "پیشنهاد هوشمند بر اساس محیط کلان و خرد"}
          </Button>
          <Button type="button" variant="secondary" onClick={() => setDialogOpen(true)} disabled={busy}>
            استخراج از لینک یا متن گزارش
          </Button>
        </div>
        {message ? <p className="text-sm leading-body text-muted-foreground">{message}</p> : null}
        {error ? <p className="text-sm leading-body text-destructive">{error}</p> : null}
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as StrategySectionKey)}>
        <TabsList>
          <TabsTrigger value="foundations_stp">۱. مبانی و STP</TabsTrigger>
          <TabsTrigger value="competitive">۲. رقابت و ماتریس‌ها</TabsTrigger>
          <TabsTrigger value="mintzberg">۳. جنگل استراتژی مینتزبرگ</TabsTrigger>
        </TabsList>

        <TabsContent value={tab} className="flex flex-col gap-section">
          {visibleTools.map((tool) => (
            <section key={tool.key} className="rounded-lg border border-border bg-background p-card">
              <div className="flex items-start justify-between gap-3">
                <label className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 accent-primary"
                    checked={form.enabledTools[tool.key]}
                    onChange={(event) => toggleTool(tool.key, event.target.checked)}
                  />
                  <span>
                    <span className="block text-base font-semibold leading-section">{tool.title}</span>
                    <span className="block text-xs font-medium leading-label text-muted-foreground">
                      {tool.englishTitle}
                    </span>
                  </span>
                </label>
                <IndicatorDefinition
                  title={tool.title}
                  englishTitle={tool.englishTitle}
                  definition={tool.definitionAndRole}
                />
              </div>

              {form.enabledTools[tool.key] ? (
                <div className="mt-field flex flex-col gap-field">
                  {tool.key === "foundations" ? (
                    <>
                      <Textarea value={form.foundations.vision} onChange={(event) => setForm((current) => ({ ...current, foundations: { ...current.foundations, vision: event.target.value } }))} placeholder="چشم‌انداز" />
                      <Textarea value={form.foundations.mission} onChange={(event) => setForm((current) => ({ ...current, foundations: { ...current.foundations, mission: event.target.value } }))} placeholder="مأموریت بازارمحور" />
                      <Textarea value={form.foundations.values} onChange={(event) => setForm((current) => ({ ...current, foundations: { ...current.foundations, values: event.target.value } }))} placeholder="ارزش‌های محوری" />
                      <Textarea value={form.foundations.goals} onChange={(event) => setForm((current) => ({ ...current, foundations: { ...current.foundations, goals: event.target.value } }))} placeholder="اهداف غایی" />
                      <Select value={form.foundations.planningLevel} onChange={(event) => setForm((current) => ({ ...current, foundations: { ...current.foundations, planningLevel: event.target.value as StrategyForm["foundations"]["planningLevel"] } }))}>
                        <option value="">سطح برنامه‌ریزی</option>
                        {planningLevels.map((level) => (
                          <option key={level} value={level}>{planningLevelLabels[level]}</option>
                        ))}
                      </Select>
                      <Select value={form.foundations.timeHorizon} onChange={(event) => setForm((current) => ({ ...current, foundations: { ...current.foundations, timeHorizon: event.target.value as StrategyForm["foundations"]["timeHorizon"] } }))}>
                        <option value="">افق زمانی</option>
                        {timeHorizons.map((horizon) => (
                          <option key={horizon} value={horizon}>{timeHorizonLabels[horizon]}</option>
                        ))}
                      </Select>
                      <StrategySourceBadge sourceType={form.foundations.sourceType} />
                    </>
                  ) : null}

                  {tool.key === "segmentation" ? (
                    <>
                      {form.segments.map((segment, index) => (
                        <div key={segment.id} className="rounded-md border border-border p-3">
                          <Input
                            value={segment.name}
                            onChange={(event) =>
                              setForm((current) => ({
                                ...current,
                                segments: current.segments.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, name: event.target.value } : item,
                                ),
                              }))
                            }
                            placeholder="نام بخش بازار"
                          />
                          <div className="mt-3 grid gap-2 sm:grid-cols-3">
                            {segmentationCriteria.map((criterion) => (
                              <label key={criterion.key} className="flex flex-col gap-1">
                                <span className="text-xs font-medium leading-label text-muted-foreground">
                                  {criterion.title} ({formatStrategyNumberFa(criterion.weight * 100, 0)}٪)
                                </span>
                                <Input
                                  type="number"
                                  min={1}
                                  max={10}
                                  value={segment.scores[criterion.key] || ""}
                                  onChange={(event) =>
                                    setForm((current) => ({
                                      ...current,
                                      segments: current.segments.map((item, itemIndex) =>
                                        itemIndex === index
                                          ? {
                                              ...item,
                                              scores: {
                                                ...item.scores,
                                                [criterion.key]: Number(event.target.value) || 0,
                                              },
                                            }
                                          : item,
                                      ),
                                    }))
                                  }
                                />
                              </label>
                            ))}
                          </div>
                          <p className="mt-2 text-sm leading-body tabular-nums">
                            امتیاز وزنی: {formatStrategyNumberFa(weightedSegmentScore(segment.scores) ?? 0)}
                          </p>
                          <Textarea
                            className="mt-2"
                            value={segment.note}
                            onChange={(event) =>
                              setForm((current) => ({
                                ...current,
                                segments: current.segments.map((item, itemIndex) =>
                                  itemIndex === index ? { ...item, note: event.target.value } : item,
                                ),
                              }))
                            }
                            placeholder="یادداشت بخش"
                          />
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            segments: [
                              ...current.segments,
                              { id: newSegmentId(), name: "", scores: emptyScores(), note: "" },
                            ],
                          }))
                        }
                      >
                        افزودن بخش بازار
                      </Button>
                      {ranked.length > 0 ? (
                        <p className="text-sm leading-body">
                          رتبه‌بندی: {ranked.map((item) => `${item.rank}. ${item.name}`).join("، ")}
                        </p>
                      ) : null}
                    </>
                  ) : null}

                  {tool.key === "targeting" ? (
                    <>
                      <Select value={form.targeting.coveragePattern} onChange={(event) => setForm((current) => ({ ...current, targeting: { ...current.targeting, coveragePattern: event.target.value as StrategyForm["targeting"]["coveragePattern"] } }))}>
                        <option value="">الگوی پوشش محصول-بازار</option>
                        {coveragePatterns.map((item) => (
                          <option key={item} value={item}>{coveragePatternLabels[item]}</option>
                        ))}
                      </Select>
                      <Select value={form.targeting.coverageApproach} onChange={(event) => setForm((current) => ({ ...current, targeting: { ...current.targeting, coverageApproach: event.target.value as StrategyForm["targeting"]["coverageApproach"] } }))}>
                        <option value="">رویکرد پوشش</option>
                        {coverageApproaches.map((item) => (
                          <option key={item} value={item}>{coverageApproachLabels[item]}</option>
                        ))}
                      </Select>
                      {form.segments.map((segment) => {
                        const current = form.targeting.geScores.find((item) => item.segmentId === segment.id) ?? {
                          segmentId: segment.id,
                          attractiveness: 0,
                          strength: 0,
                        };
                        return (
                          <div key={segment.id} className="grid gap-2 sm:grid-cols-2">
                            <label className="flex flex-col gap-1">
                              <span className="text-xs font-medium leading-label text-muted-foreground">
                                جذابیت بازار برای {segment.name || "بخش"}
                              </span>
                              <Input
                                type="number"
                                min={1}
                                max={5}
                                value={current.attractiveness || ""}
                                onChange={(event) =>
                                  setForm((formState) => ({
                                    ...formState,
                                    targeting: {
                                      ...formState.targeting,
                                      geScores: [
                                        ...formState.targeting.geScores.filter((item) => item.segmentId !== segment.id),
                                        { ...current, attractiveness: Number(event.target.value) || 0 },
                                      ],
                                    },
                                  }))
                                }
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="text-xs font-medium leading-label text-muted-foreground">توانمندی رقابتی</span>
                              <Input
                                type="number"
                                min={1}
                                max={5}
                                value={current.strength || ""}
                                onChange={(event) =>
                                  setForm((formState) => ({
                                    ...formState,
                                    targeting: {
                                      ...formState.targeting,
                                      geScores: [
                                        ...formState.targeting.geScores.filter((item) => item.segmentId !== segment.id),
                                        { ...current, strength: Number(event.target.value) || 0 },
                                      ],
                                    },
                                  }))
                                }
                              />
                            </label>
                          </div>
                        );
                      })}
                      <div className="grid gap-2 sm:grid-cols-3">
                        {(["personal", "value", "profitability"] as const).map((key) => (
                          <label key={key} className="flex flex-col gap-1">
                            <span className="text-xs font-medium leading-label text-muted-foreground">
                              {key === "personal" ? "رضایت شخصی" : key === "value" ? "ارزش برای بازار" : "سودآوری"}
                            </span>
                            <Input
                              type="number"
                              min={1}
                              max={10}
                              value={form.targeting.pvp[key] || ""}
                              onChange={(event) =>
                                setForm((current) => ({
                                  ...current,
                                  targeting: {
                                    ...current.targeting,
                                    pvp: { ...current.targeting.pvp, [key]: Number(event.target.value) || 0 },
                                  },
                                }))
                              }
                            />
                          </label>
                        ))}
                      </div>
                      {pvpAverage(form.targeting.pvp) !== null ? (
                        <p className="text-sm leading-body tabular-nums">
                          میانگین PVP: {formatStrategyNumberFa(pvpAverage(form.targeting.pvp) ?? 0)}
                        </p>
                      ) : null}
                      {form.targeting.bcgProducts.map((product, index) => (
                        <div key={`${product.name}-${index}`} className="grid gap-2 sm:grid-cols-2">
                          <Input
                            value={product.name}
                            onChange={(event) =>
                              setForm((current) => ({
                                ...current,
                                targeting: {
                                  ...current.targeting,
                                  bcgProducts: current.targeting.bcgProducts.map((item, itemIndex) =>
                                    itemIndex === index ? { ...item, name: event.target.value } : item,
                                  ),
                                },
                              }))
                            }
                            placeholder="نام محصول یا خط"
                          />
                          <Select
                            value={product.quadrant}
                            onChange={(event) =>
                              setForm((current) => ({
                                ...current,
                                targeting: {
                                  ...current.targeting,
                                  bcgProducts: current.targeting.bcgProducts.map((item, itemIndex) =>
                                    itemIndex === index
                                      ? { ...item, quadrant: event.target.value as BcgQuadrant }
                                      : item,
                                  ),
                                },
                              }))
                            }
                          >
                            {bcgQuadrants.map((quadrant) => (
                              <option key={quadrant} value={quadrant}>{bcgQuadrantLabels[quadrant]}</option>
                            ))}
                          </Select>
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() =>
                          setForm((current) => ({
                            ...current,
                            targeting: {
                              ...current.targeting,
                              bcgProducts: [...current.targeting.bcgProducts, { name: "", quadrant: "question" }],
                            },
                          }))
                        }
                      >
                        افزودن محصول BCG
                      </Button>
                    </>
                  ) : null}

                  {tool.key === "positioning" ? (
                    <>
                      <Textarea value={form.positioning.usp} onChange={(event) => setForm((current) => ({ ...current, positioning: { ...current.positioning, usp: event.target.value } }))} placeholder="پیشنهاد فروش منحصربه‌فرد" />
                      <Textarea value={form.positioning.statement} onChange={(event) => setForm((current) => ({ ...current, positioning: { ...current.positioning, statement: event.target.value } }))} placeholder="بیانیه رسمی جایگاه" />
                      <Select value={form.positioning.valuePrice} onChange={(event) => setForm((current) => ({ ...current, positioning: { ...current.positioning, valuePrice: event.target.value as StrategyForm["positioning"]["valuePrice"] } }))}>
                        <option value="">ماتریس ارزش در برابر قیمت</option>
                        {valuePricePositions.map((item) => (
                          <option key={item} value={item}>{valuePriceLabels[item]}</option>
                        ))}
                      </Select>
                      <Select value={form.positioning.strategyClock} onChange={(event) => setForm((current) => ({ ...current, positioning: { ...current.positioning, strategyClock: event.target.value as StrategyForm["positioning"]["strategyClock"] } }))}>
                        <option value="">ساعت استراتژی</option>
                        {strategyClockPositions.map((item) => (
                          <option key={item} value={item}>{strategyClockCatalog[item].title}</option>
                        ))}
                      </Select>
                      {form.positioning.strategyClock ? (
                        <p className="text-sm leading-body text-muted-foreground">
                          {strategyClockCatalog[form.positioning.strategyClock].definitionAndRole}
                        </p>
                      ) : null}
                      <Textarea value={form.positioning.clockNote} onChange={(event) => setForm((current) => ({ ...current, positioning: { ...current.positioning, clockNote: event.target.value } }))} placeholder="یادداشت جایگاه ساعت استراتژی" />
                    </>
                  ) : null}

                  {tool.key === "generic" ? (
                    <>
                      <Select value={form.generic.direction} onChange={(event) => setForm((current) => ({ ...current, generic: { ...current.generic, direction: event.target.value as StrategyForm["generic"]["direction"] } }))}>
                        <option value="">جهت اصلی</option>
                        {genericDirections.map((item) => (
                          <option key={item} value={item}>{genericDirectionLabels[item]}</option>
                        ))}
                      </Select>
                      <Textarea value={form.generic.narrative} onChange={(event) => setForm((current) => ({ ...current, generic: { ...current.generic, narrative: event.target.value } }))} placeholder="تشریح جهت استراتژیک" />
                    </>
                  ) : null}

                  {tool.key === "competitive" ? (
                    <>
                      <Select value={form.competitive.role} onChange={(event) => setForm((current) => ({ ...current, competitive: { ...current.competitive, role: event.target.value as StrategyForm["competitive"]["role"] } }))}>
                        <option value="">نقش در بازار</option>
                        {competitiveRoles.map((item) => (
                          <option key={item} value={item}>{competitiveRoleLabels[item]}</option>
                        ))}
                      </Select>
                      <div className="flex flex-col gap-2">
                        <p className="text-xs font-medium leading-label text-muted-foreground">اقدامات تهاجمی</p>
                        {offensiveTactics.map((item) => (
                          <label key={item} className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              className="size-4 accent-primary"
                              checked={form.competitive.offensive.includes(item)}
                              onChange={(event) =>
                                setForm((current) => ({
                                  ...current,
                                  competitive: {
                                    ...current.competitive,
                                    offensive: event.target.checked
                                      ? [...current.competitive.offensive, item]
                                      : current.competitive.offensive.filter((entry) => entry !== item),
                                  },
                                }))
                              }
                            />
                            {offensiveTacticLabels[item]}
                          </label>
                        ))}
                      </div>
                      <div className="flex flex-col gap-2">
                        <p className="text-xs font-medium leading-label text-muted-foreground">اقدامات تدافعی</p>
                        {defensiveTactics.map((item) => (
                          <label key={item} className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              className="size-4 accent-primary"
                              checked={form.competitive.defensive.includes(item)}
                              onChange={(event) =>
                                setForm((current) => ({
                                  ...current,
                                  competitive: {
                                    ...current.competitive,
                                    defensive: event.target.checked
                                      ? [...current.competitive.defensive, item]
                                      : current.competitive.defensive.filter((entry) => entry !== item),
                                  },
                                }))
                              }
                            />
                            {defensiveTacticLabels[item]}
                          </label>
                        ))}
                      </div>
                      <Textarea value={form.competitive.note} onChange={(event) => setForm((current) => ({ ...current, competitive: { ...current.competitive, note: event.target.value } }))} placeholder="یادداشت تاکتیک رقابتی" />
                    </>
                  ) : null}

                  {tool.key === "swot" ? (
                    <>
                      <Textarea value={form.swot.strengths} onChange={(event) => setForm((current) => ({ ...current, swot: { ...current.swot, strengths: event.target.value } }))} placeholder="قوت‌ها؛ هر مورد در یک خط" />
                      <Textarea value={form.swot.weaknesses} onChange={(event) => setForm((current) => ({ ...current, swot: { ...current.swot, weaknesses: event.target.value } }))} placeholder="ضعف‌ها؛ هر مورد در یک خط" />
                      <Textarea value={form.swot.opportunities} onChange={(event) => setForm((current) => ({ ...current, swot: { ...current.swot, opportunities: event.target.value } }))} placeholder="فرصت‌ها؛ هر مورد در یک خط" />
                      <Textarea value={form.swot.threats} onChange={(event) => setForm((current) => ({ ...current, swot: { ...current.swot, threats: event.target.value } }))} placeholder="تهدیدها؛ هر مورد در یک خط" />
                      <Textarea value={form.swot.so} onChange={(event) => setForm((current) => ({ ...current, swot: { ...current.swot, so: event.target.value } }))} placeholder="راهبرد SO تهاجمی" />
                      <Textarea value={form.swot.wo} onChange={(event) => setForm((current) => ({ ...current, swot: { ...current.swot, wo: event.target.value } }))} placeholder="راهبرد WO بازنگری / تنوع" />
                      <Textarea value={form.swot.st} onChange={(event) => setForm((current) => ({ ...current, swot: { ...current.swot, st: event.target.value } }))} placeholder="راهبرد ST رقابتی" />
                      <Textarea value={form.swot.wt} onChange={(event) => setForm((current) => ({ ...current, swot: { ...current.swot, wt: event.target.value } }))} placeholder="راهبرد WT تدافعی" />
                    </>
                  ) : null}

                  {tool.key === "space" ? (
                    <>
                      {spaceDimensions.map((dimension) => (
                        <div key={dimension} className="flex flex-col gap-2">
                          <p className="text-sm font-semibold leading-section">{spaceDimensionLabels[dimension]}</p>
                          <p className="text-xs font-medium leading-label text-muted-foreground">{spaceDimensionHints[dimension]}</p>
                          {spaceFactors[dimension].map((factor) => {
                            const current = form.space.factors[dimension].find((item) => item.key === factor.key);
                            if (!current) return null;
                            return (
                              <div key={factor.key} className="rounded-md border border-border p-3">
                                <label className="flex items-center gap-2 text-sm">
                                  <input
                                    type="checkbox"
                                    className="size-4 accent-primary"
                                    checked={current.selected}
                                    onChange={(event) =>
                                      setForm((formState) => ({
                                        ...formState,
                                        space: {
                                          ...formState.space,
                                          factors: {
                                            ...formState.space.factors,
                                            [dimension]: formState.space.factors[dimension].map((item) =>
                                              item.key === factor.key ? { ...item, selected: event.target.checked } : item,
                                            ),
                                          },
                                        },
                                      }))
                                    }
                                  />
                                  {factor.title}
                                </label>
                                {current.selected ? (
                                  <Input
                                    className="mt-2"
                                    type="number"
                                    min={dimension === "fs" || dimension === "is" ? 1 : -6}
                                    max={dimension === "fs" || dimension === "is" ? 6 : -1}
                                    value={current.score || ""}
                                    onChange={(event) =>
                                      setForm((formState) => ({
                                        ...formState,
                                        space: {
                                          ...formState.space,
                                          factors: {
                                            ...formState.space.factors,
                                            [dimension]: formState.space.factors[dimension].map((item) =>
                                              item.key === factor.key
                                                ? { ...item, score: Number(event.target.value) || 0 }
                                                : item,
                                            ),
                                          },
                                        },
                                      }))
                                    }
                                  />
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      ))}
                      {spacePreview.x !== null && spacePreview.y !== null ? (
                        <p className="text-sm leading-body tabular-nums">
                          پیش‌نمایش SPACE: X={formatStrategyNumberFa(spacePreview.x)} ، Y={formatStrategyNumberFa(spacePreview.y)}
                        </p>
                      ) : null}
                    </>
                  ) : null}

                  {tool.key === "ie" ? (
                    <>
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-xs font-medium leading-label text-muted-foreground">IFE مستقیم (۱ تا ۴)</span>
                          <Input value={form.ie.ifeScore} onChange={(event) => setForm((current) => ({ ...current, ie: { ...current.ie, ifeScore: event.target.value } }))} />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-xs font-medium leading-label text-muted-foreground">EFE مستقیم (۱ تا ۴)</span>
                          <Input value={form.ie.efeScore} onChange={(event) => setForm((current) => ({ ...current, ie: { ...current.ie, efeScore: event.target.value } }))} />
                        </label>
                      </div>
                      {(["ifeFactors", "efeFactors"] as const).map((group) => (
                        <div key={group} className="flex flex-col gap-2">
                          <p className="text-xs font-medium leading-label text-muted-foreground">
                            {group === "ifeFactors" ? "عوامل داخلی وزن‌دار" : "عوامل خارجی وزن‌دار"}
                          </p>
                          {form.ie[group].map((factor, index) => (
                            <div key={`${group}-${index}`} className="grid gap-2 sm:grid-cols-3">
                              <Input
                                value={factor.name}
                                onChange={(event) =>
                                  setForm((current) => ({
                                    ...current,
                                    ie: {
                                      ...current.ie,
                                      [group]: current.ie[group].map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, name: event.target.value } : item,
                                      ),
                                    },
                                  }))
                                }
                                placeholder="نام عامل"
                              />
                              <Input
                                type="number"
                                min={0}
                                max={1}
                                step={0.05}
                                value={factor.weight}
                                onChange={(event) =>
                                  setForm((current) => ({
                                    ...current,
                                    ie: {
                                      ...current.ie,
                                      [group]: current.ie[group].map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, weight: Number(event.target.value) || 0 } : item,
                                      ),
                                    },
                                  }))
                                }
                              />
                              <Input
                                type="number"
                                min={1}
                                max={4}
                                step={0.1}
                                value={factor.rating}
                                onChange={(event) =>
                                  setForm((current) => ({
                                    ...current,
                                    ie: {
                                      ...current.ie,
                                      [group]: current.ie[group].map((item, itemIndex) =>
                                        itemIndex === index ? { ...item, rating: Number(event.target.value) || 1 } : item,
                                      ),
                                    },
                                  }))
                                }
                              />
                            </div>
                          ))}
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() =>
                              setForm((current) => ({
                                ...current,
                                ie: {
                                  ...current.ie,
                                  [group]: [...current.ie[group], { name: "", weight: 0.25, rating: 3 }],
                                },
                              }))
                            }
                          >
                            افزودن عامل
                          </Button>
                        </div>
                      ))}
                      {iePreview.ife !== null && iePreview.efe !== null ? (
                        <p className="text-sm leading-body tabular-nums">
                          پیش‌نمایش IE: IFE {formatStrategyNumberFa(iePreview.ife)} · EFE {formatStrategyNumberFa(iePreview.efe)}
                        </p>
                      ) : null}
                    </>
                  ) : null}

                  {tool.key === "gsm" ? (
                    <>
                      <Select value={form.gsm.growth} onChange={(event) => setForm((current) => ({ ...current, gsm: { ...current.gsm, growth: event.target.value as StrategyForm["gsm"]["growth"] } }))}>
                        <option value="">نرخ رشد بازار</option>
                        {gsmGrowthRates.map((item) => (
                          <option key={item} value={item}>{gsmGrowthLabels[item]}</option>
                        ))}
                      </Select>
                      <Select value={form.gsm.position} onChange={(event) => setForm((current) => ({ ...current, gsm: { ...current.gsm, position: event.target.value as StrategyForm["gsm"]["position"] } }))}>
                        <option value="">موقعیت رقابتی</option>
                        {gsmPositions.map((item) => (
                          <option key={item} value={item}>{gsmPositionLabels[item]}</option>
                        ))}
                      </Select>
                    </>
                  ) : null}

                  {tool.key === "five_p" ? (
                    <>
                      {fivePKeys.map((key) => (
                        <div key={key} className="rounded-md border border-border p-3">
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              className="size-4 accent-primary"
                              checked={form.fiveP.selected[key]}
                              onChange={(event) =>
                                setForm((current) => ({
                                  ...current,
                                  fiveP: {
                                    ...current.fiveP,
                                    selected: { ...current.fiveP.selected, [key]: event.target.checked },
                                  },
                                }))
                              }
                            />
                            {fivePCatalog[key].title}
                          </label>
                          {form.fiveP.selected[key] ? (
                            <Textarea
                              className="mt-2"
                              value={form.fiveP.notes[key]}
                              onChange={(event) =>
                                setForm((current) => ({
                                  ...current,
                                  fiveP: {
                                    ...current.fiveP,
                                    notes: { ...current.fiveP.notes, [key]: event.target.value },
                                  },
                                }))
                              }
                            />
                          ) : null}
                        </div>
                      ))}
                    </>
                  ) : null}

                  {tool.key === "deliberate_emergent" ? (
                    <>
                      <p className="text-sm leading-body">{deliberateEmergentLabels[form.deliberateEmergent.level]}</p>
                      <Slider
                        min={1}
                        max={5}
                        step={1}
                        value={[form.deliberateEmergent.level]}
                        onValueChange={(value) =>
                          setForm((current) => ({
                            ...current,
                            deliberateEmergent: {
                              ...current.deliberateEmergent,
                              level: (value[0] ?? 3) as StrategyForm["deliberateEmergent"]["level"],
                            },
                          }))
                        }
                      />
                      <Textarea
                        value={form.deliberateEmergent.note}
                        onChange={(event) =>
                          setForm((current) => ({
                            ...current,
                            deliberateEmergent: { ...current.deliberateEmergent, note: event.target.value },
                          }))
                        }
                        placeholder="توضیح تعادل برنامه و انطباق با توجه به تلاطم بازار"
                      />
                    </>
                  ) : null}

                  {tool.key === "schools" ? (
                    <>
                      {mintzbergSchoolGroups.map((group) => (
                        <div key={group.key} className="flex flex-col gap-2">
                          <p className="text-sm font-semibold leading-section">{group.title}</p>
                          {group.schools
                            .filter((key) => strategyItemMatchesQuery(mintzbergSchools[key], query))
                            .map((key) => {
                              const school = mintzbergSchools[key];
                              const current = form.schools[key];
                              return (
                                <div key={key} className="rounded-md border border-border p-3">
                                  <div className="flex items-start justify-between gap-2">
                                    <label className="flex items-center gap-2 text-sm">
                                      <input
                                        type="checkbox"
                                        className="size-4 accent-primary"
                                        checked={current.selected}
                                        onChange={(event) =>
                                          setForm((formState) => ({
                                            ...formState,
                                            schools: {
                                              ...formState.schools,
                                              [key]: { ...formState.schools[key], selected: event.target.checked },
                                            },
                                          }))
                                        }
                                      />
                                      {school.title}
                                    </label>
                                    <IndicatorDefinition
                                      title="تعریف، فرض اصلی و زمان کاربرد مکتب"
                                      englishTitle={school.englishTitle}
                                      definition={school.definitionAndRole}
                                    />
                                  </div>
                                  <p className="text-xs font-medium leading-label text-muted-foreground">{school.englishTitle}</p>
                                  {current.selected ? (
                                    <div className="mt-2 flex flex-col gap-2">
                                      <Input
                                        type="number"
                                        min={1}
                                        max={5}
                                        value={current.fit || ""}
                                        onChange={(event) =>
                                          setForm((formState) => ({
                                            ...formState,
                                            schools: {
                                              ...formState.schools,
                                              [key]: {
                                                ...formState.schools[key],
                                                fit: Number(event.target.value) || 0,
                                              },
                                            },
                                          }))
                                        }
                                        placeholder="تناسب با کسب‌وکار ۱ تا ۵"
                                      />
                                      <Textarea
                                        value={current.note}
                                        onChange={(event) =>
                                          setForm((formState) => ({
                                            ...formState,
                                            schools: {
                                              ...formState.schools,
                                              [key]: { ...formState.schools[key], note: event.target.value },
                                            },
                                          }))
                                        }
                                        placeholder="یادداشت اجرایی"
                                      />
                                      <StrategySourceBadge sourceType={current.sourceType} />
                                    </div>
                                  ) : null}
                                </div>
                              );
                            })}
                        </div>
                      ))}
                    </>
                  ) : null}
                </div>
              ) : null}
            </section>
          ))}
        </TabsContent>
      </Tabs>

      <Button type="button" onClick={onSave} disabled={busy}>
        {pending ? "در حال ذخیره…" : "ذخیره استراتژی"}
      </Button>

      <PestelWebReportDialog
        open={dialogOpen}
        pending={aiPending}
        title="پیشنهادهای استراتژیک از گزارش تحلیلی استخراج می‌شود."
        onOpenChange={setDialogOpen}
        onSubmit={({ urls, reportText }) => {
          void runExtract(urls, reportText);
        }}
      />
    </div>
  );
}
