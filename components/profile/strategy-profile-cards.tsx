import { IndicatorDefinition } from "@/components/profile/indicator-definition";
import { PestelSourceBadge, PestelSourceLinks } from "@/components/profile/pestel-source-badge";
import { Card } from "@/components/ui/card";
import { formatUtcTimestamp } from "@/lib/dates";
import {
  compactPestelSourceUrls,
  formatAverageFa,
  hasFilledPestelIndicators,
  hasFilledPorterIndicators,
  pestelConditionLabels,
  pestelConditionTone,
  pestelDimensionAverage,
  pestelDimensionCondition,
  pestelDimensions,
  pestelLevelCondition,
  pestelLevelDef,
  pestelLevelLabels,
  pestelOverallAverage,
  pestelOverallCondition,
  porterForceAverage,
  porterForcePressure,
  porterForces,
  porterLevelDef,
  porterOverallAverage,
  porterPressureFromAverage,
  porterPressureLabels,
  porterPressureTone,
  porterScoreLabels,
  porterScorePressure,
  readMacroContext,
  readStoredPestelIndicator,
  readStoredPorterIndicator,
  type PestelCondition,
  type PestelLevel,
  type PestelSourceType,
  type PorterForceKey,
  type PorterLevel,
  type PorterPressure,
  type PorterSourceType,
  type StoredPestelIndicators,
  type StoredPorterIndicators,
} from "@/lib/strategy-frameworks";

const porterChartVars = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

function ConditionBadge({ condition }: { condition: PestelCondition }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${pestelConditionTone(condition)}`}
    >
      {pestelConditionLabels[condition]}
    </span>
  );
}

function PressureBadge({ pressure }: { pressure: PorterPressure }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${porterPressureTone(pressure)}`}
    >
      {porterPressureLabels[pressure]}
    </span>
  );
}

export function PestelProfileCard({
  summaries,
  indicators,
  fallbackIndustry = "",
}: {
  summaries: {
    political: string;
    economic: string;
    social: string;
    technological: string;
    environmental: string;
    legal: string;
  } | null;
  indicators: StoredPestelIndicators | null;
  fallbackIndustry?: string;
}) {
  const filledText = summaries
    ? Object.values(summaries).some((value) => value.trim().length > 0)
    : false;
  const filledIndicators = hasFilledPestelIndicators(indicators);
  const context = readMacroContext(indicators, fallbackIndustry);

  if (!filledText && !filledIndicators && !indicators?.macroContext) {
    return (
      <Card>
        <h2 className="text-base font-semibold leading-section">محیط کلان (PESTEL)</h2>
        <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>
      </Card>
    );
  }

  const overall = pestelOverallAverage(indicators);
  const condition = pestelOverallCondition(indicators);

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold leading-section">محیط کلان (PESTEL)</h2>
          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
            شاخص‌های انتخاب‌شده نسبت به وضعیت نرمال
          </p>
          <p className="mt-2 text-sm leading-body">
            کشور مورد نظر: {context.country}
            {context.industry ? ` · نوع صنعت: ${context.industry}` : ""}
          </p>
        </div>
        {overall !== null && condition ? (
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tabular-nums leading-body">
              {formatAverageFa(overall)} از ۵
            </span>
            <ConditionBadge condition={condition} />
          </div>
        ) : null}
      </div>

      <div className="mt-field flex flex-col gap-field">
        {pestelDimensions.map((dimension) => {
          const average = pestelDimensionAverage(indicators, dimension.key);
          const dimensionCondition = pestelDimensionCondition(indicators, dimension.key);
          const summary = summaries?.[dimension.key]?.trim() ?? "";
          const selected = dimension.indicators.filter((indicator) =>
            Boolean(readStoredPestelIndicator(indicators, dimension.key, indicator.key)),
          );

          return (
            <section key={dimension.key} className="rounded-lg border border-border p-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold leading-section">{dimension.title}</h3>
                <div className="flex items-center gap-2">
                  {average !== null ? (
                    <span className="text-sm font-semibold tabular-nums leading-body">
                      {formatAverageFa(average)} از ۵
                    </span>
                  ) : null}
                  {dimensionCondition ? <ConditionBadge condition={dimensionCondition} /> : null}
                </div>
              </div>

              {selected.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-3">
                  {selected.map((indicator) => {
                    const item = readStoredPestelIndicator(
                      indicators,
                      dimension.key,
                      indicator.key,
                    );
                    if (!item) return null;
                    const level = pestelLevelDef(indicator, item.level);
                    const levelCondition = pestelLevelCondition(item.level);
                    const sourceType = (item.sourceType ?? "manual") as PestelSourceType;
                    const sourceUrls = compactPestelSourceUrls(item.sourceUrls);
                    return (
                      <li key={indicator.key}>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex min-w-0 items-start gap-1">
                            <p className="text-sm leading-body">{indicator.title}</p>
                            <IndicatorDefinition
                              title={indicator.title}
                              englishTitle={indicator.englishTitle}
                              definition={indicator.definitionAndRole}
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <PestelSourceBadge sourceType={sourceType} />
                            {levelCondition ? (
                              <ConditionBadge condition={levelCondition} />
                            ) : null}
                          </div>
                        </div>
                        <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                          سطح {item.level.toLocaleString("fa-IR")} ·{" "}
                          {pestelLevelLabels[item.level as PestelLevel]}
                          {level ? ` — ${level.benchmark}` : ""}
                        </p>
                        {item.note ? (
                          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                            {item.note}
                          </p>
                        ) : null}
                        {item.sourceNote ? (
                          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                            استناد منبع: {item.sourceNote}
                          </p>
                        ) : null}
                        {item.updatedAtUtc ? (
                          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                            زمان ثبت: {formatUtcTimestamp(item.updatedAtUtc)}
                          </p>
                        ) : null}
                        <PestelSourceLinks urls={sourceUrls} />
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-body text-muted-foreground">
                  شاخصی انتخاب نشده
                </p>
              )}

              {summary ? (
                <p className="mt-3 text-sm leading-body whitespace-pre-wrap">{summary}</p>
              ) : null}
            </section>
          );
        })}
      </div>
    </Card>
  );
}

export function PorterProfileCard({
  scores,
  indicators,
}: {
  scores: Record<PorterForceKey, number> | null;
  indicators: StoredPorterIndicators | null;
}) {
  const filledIndicators = hasFilledPorterIndicators(indicators);
  const filledSummaries = porterForces.some(
    (force) => (indicators?.summaries?.[force.key]?.trim() ?? "").length > 0,
  );

  if (!scores && !filledIndicators && !filledSummaries) {
    return (
      <Card>
        <h2 className="text-base font-semibold leading-section">محیط میانی (۵ نیروی پورتر)</h2>
        <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>
      </Card>
    );
  }

  const overall = porterOverallAverage(indicators);
  const overallPressure = porterPressureFromAverage(overall);

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold leading-section">محیط میانی (۵ نیروی پورتر)</h2>
          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
            شاخص‌های انتخاب‌شده شدت فشار رقابتی
          </p>
        </div>
        {overall !== null && overallPressure ? (
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tabular-nums leading-body">
              {formatAverageFa(overall)} از ۵
            </span>
            <PressureBadge pressure={overallPressure} />
          </div>
        ) : null}
      </div>

      <div className="mt-field flex flex-col gap-field">
        {porterForces.map((force, index) => {
          const average = porterForceAverage(indicators, force.key);
          const pressure = porterForcePressure(indicators, force.key);
          const fallback = scores?.[force.key];
          const displayAverage = average ?? (typeof fallback === "number" ? fallback : null);
          const displayPressure =
            pressure ?? porterPressureFromAverage(displayAverage);
          const summary = indicators?.summaries?.[force.key]?.trim() ?? "";
          const selected = force.indicators.filter((indicator) =>
            Boolean(readStoredPorterIndicator(indicators, force.key, indicator.key)),
          );
          const width = displayAverage === null ? 0 : (displayAverage / 5) * 100;

          return (
            <section key={force.key} className="rounded-lg border border-border p-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold leading-section">{force.title}</h3>
                <div className="flex items-center gap-2">
                  {displayAverage !== null ? (
                    <span className="text-sm font-semibold tabular-nums leading-body">
                      {formatAverageFa(displayAverage)} از ۵
                    </span>
                  ) : null}
                  {displayPressure ? <PressureBadge pressure={displayPressure} /> : null}
                </div>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${width}%`,
                    backgroundColor: porterChartVars[index],
                  }}
                />
              </div>

              {selected.length > 0 ? (
                <ul className="mt-3 flex flex-col gap-3">
                  {selected.map((indicator) => {
                    const item = readStoredPorterIndicator(indicators, force.key, indicator.key);
                    if (!item) return null;
                    const level = porterLevelDef(indicator, item.score);
                    const scorePressure = porterScorePressure(item.score);
                    const sourceType = (item.sourceType ?? "manual") as PorterSourceType;
                    const sourceUrls = compactPestelSourceUrls(item.sourceUrls);
                    return (
                      <li key={indicator.key}>
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex min-w-0 items-start gap-1">
                            <p className="text-sm leading-body">{indicator.title}</p>
                            <IndicatorDefinition
                              title={indicator.title}
                              englishTitle={indicator.englishTitle}
                              definition={indicator.definitionAndRole}
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <PestelSourceBadge sourceType={sourceType} />
                            {scorePressure ? <PressureBadge pressure={scorePressure} /> : null}
                          </div>
                        </div>
                        <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                          سطح {item.score.toLocaleString("fa-IR")} ·{" "}
                          {porterScoreLabels[item.score as PorterLevel]}
                          {level ? ` — ${level.benchmark}` : ""}
                        </p>
                        {item.note ? (
                          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                            {item.note}
                          </p>
                        ) : null}
                        {item.sourceNote ? (
                          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                            استناد منبع: {item.sourceNote}
                          </p>
                        ) : null}
                        {item.updatedAtUtc ? (
                          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                            زمان ثبت: {formatUtcTimestamp(item.updatedAtUtc)}
                          </p>
                        ) : null}
                        <PestelSourceLinks urls={sourceUrls} />
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-body text-muted-foreground">
                  شاخصی انتخاب نشده
                </p>
              )}

              {summary ? (
                <p className="mt-3 text-sm leading-body whitespace-pre-wrap">{summary}</p>
              ) : null}
            </section>
          );
        })}
      </div>
    </Card>
  );
}
