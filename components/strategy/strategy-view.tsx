import { IndicatorDefinition } from "@/components/profile/indicator-definition";
import { NineCellGrid } from "@/components/strategy/nine-cell-grid";
import { SpaceChart } from "@/components/strategy/space-chart";
import { StrategySourceBadge, StrategySourceLinks } from "@/components/strategy/strategy-source-badge";
import { Card } from "@/components/ui/card";
import { formatUtcTimestamp } from "@/lib/dates";
import {
  bcgQuadrantLabels,
  bcgRecommendedStrategies,
  calculateSpace,
  competitiveRoleLabels,
  coverageApproachLabels,
  coveragePatternLabels,
  defensiveTacticLabels,
  deliberateEmergentLabels,
  findStrategyTool,
  fivePCatalog,
  formatStrategyNumberFa,
  genericDirectionLabels,
  geCell,
  geZoneLabels,
  gsmGrowthLabels,
  gsmPositionLabels,
  gsmQuadrant,
  gsmQuadrantStrategies,
  hasFilledStrategyData,
  ieCell,
  ieZoneLabels,
  mintzbergSchools,
  offensiveTacticLabels,
  planningLevelLabels,
  pvpAverage,
  rankSegments,
  resolveIeScores,
  segmentationCriteria,
  spaceDimensionLabels,
  spaceFactors,
  spaceQuadrantLabels,
  strategyClockCatalog,
  timeHorizonLabels,
  valuePriceLabels,
  type StoredStrategyData,
  type StrategySourceMeta,
} from "@/lib/strategy-module-framework";

function SourceRow({ meta }: { meta?: Partial<StrategySourceMeta> }) {
  if (!meta?.sourceType && !meta?.updatedAtUtc) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      <StrategySourceBadge sourceType={meta.sourceType ?? "manual"} />
      {meta.updatedAtUtc ? (
        <span className="text-xs font-medium leading-label text-muted-foreground">
          {formatUtcTimestamp(meta.updatedAtUtc)}
        </span>
      ) : null}
      <StrategySourceLinks urls={meta.sourceUrls ?? []} />
    </div>
  );
}

function ToolHeading({ toolKey }: { toolKey: string }) {
  const tool = findStrategyTool(toolKey);
  if (!tool) return null;
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <h2 className="text-base font-semibold leading-section">{tool.title}</h2>
        <p className="text-xs font-medium leading-label text-muted-foreground">{tool.englishTitle}</p>
      </div>
      <IndicatorDefinition
        title={tool.title}
        englishTitle={tool.englishTitle}
        definition={tool.definitionAndRole}
      />
    </div>
  );
}

function TextBlock({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null;
  return (
    <div>
      <p className="text-xs font-medium leading-label text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm leading-body whitespace-pre-wrap">{value}</p>
    </div>
  );
}

export function StrategyView({ stored }: { stored: StoredStrategyData | null }) {
  if (!hasFilledStrategyData(stored) || !stored) {
    return (
      <Card>
        <p className="text-sm leading-body text-muted-foreground">
          هنوز ابزار یا مکتب استراتژی انتخاب و ذخیره نشده است.
        </p>
      </Card>
    );
  }

  const ranked = stored.segmentation ? rankSegments(stored.segmentation.segments) : [];
  const space = stored.space ? calculateSpace(stored.space.factors) : null;
  const ieScores = stored.ie ? resolveIeScores(stored.ie) : null;
  const ie = ieScores?.ife !== null && ieScores?.efe !== null && ieScores ? ieCell(ieScores.ife, ieScores.efe) : null;

  return (
    <div className="flex flex-col gap-section">
      {stored.enabledTools.includes("foundations") && stored.foundations ? (
        <Card>
          <ToolHeading toolKey="foundations" />
          <div className="mt-field flex flex-col gap-3">
            <TextBlock label="چشم‌انداز" value={stored.foundations.vision} />
            <TextBlock label="مأموریت بازارمحور" value={stored.foundations.mission} />
            <TextBlock label="ارزش‌های محوری" value={stored.foundations.values} />
            <TextBlock label="اهداف غایی" value={stored.foundations.goals} />
            {stored.foundations.planningLevel ? (
              <TextBlock label="سطح برنامه‌ریزی" value={planningLevelLabels[stored.foundations.planningLevel]} />
            ) : null}
            {stored.foundations.timeHorizon ? (
              <TextBlock label="افق زمانی" value={timeHorizonLabels[stored.foundations.timeHorizon]} />
            ) : null}
          </div>
          <SourceRow meta={stored.foundations} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("segmentation") && stored.segmentation ? (
        <Card>
          <ToolHeading toolKey="segmentation" />
          {ranked.length === 0 ? (
            <p className="mt-3 text-sm leading-body text-muted-foreground">بخش بازاری با امتیاز کامل ثبت نشده است.</p>
          ) : (
            <ol className="mt-field flex flex-col gap-3">
              {ranked.map((item) => {
                const segment = stored.segmentation?.segments.find((entry) => entry.id === item.id);
                return (
                  <li key={item.id} className="rounded-md border border-border p-3">
                    <p className="text-sm font-semibold leading-section">
                      رتبه {formatStrategyNumberFa(item.rank, 0)} · {item.name}
                    </p>
                    <p className="mt-1 text-sm leading-body tabular-nums">
                      امتیاز وزنی: {formatStrategyNumberFa(item.score)}
                    </p>
                    {segment ? (
                      <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                        {segmentationCriteria
                          .map((criterion) => `${criterion.title}: ${formatStrategyNumberFa(segment.scores[criterion.key], 0)}`)
                          .join(" · ")}
                      </p>
                    ) : null}
                    {segment?.note ? <p className="mt-1 text-sm leading-body">{segment.note}</p> : null}
                  </li>
                );
              })}
            </ol>
          )}
          <SourceRow meta={stored.segmentation} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("targeting") && stored.targeting ? (
        <Card>
          <ToolHeading toolKey="targeting" />
          <div className="mt-field flex flex-col gap-3">
            {stored.targeting.coveragePattern ? (
              <TextBlock label="الگوی پوشش" value={coveragePatternLabels[stored.targeting.coveragePattern]} />
            ) : null}
            {stored.targeting.coverageApproach ? (
              <TextBlock label="رویکرد پوشش" value={coverageApproachLabels[stored.targeting.coverageApproach]} />
            ) : null}
            {stored.targeting.geScores.length > 0 ? (
              <div className="flex flex-col gap-3">
                {stored.targeting.geScores.map((score) => {
                  const cell = geCell(score.attractiveness, score.strength);
                  const name =
                    stored.segmentation?.segments.find((segment) => segment.id === score.segmentId)?.name ??
                    score.segmentId;
                  return (
                    <div key={score.segmentId}>
                      <p className="text-sm leading-body">
                        {name}: جذابیت {formatStrategyNumberFa(score.attractiveness, 0)} · توانمندی{" "}
                        {formatStrategyNumberFa(score.strength, 0)} · {geZoneLabels[cell.zone]}
                      </p>
                      <NineCellGrid
                        title="ماتریس GE-McKinsey"
                        activeIndex={cell.row * 3 + cell.col}
                        cells={[
                          { label: "سرمایه‌گذاری", tone: "invest" },
                          { label: "سرمایه‌گذاری", tone: "invest" },
                          { label: "انتخابی", tone: "selective" },
                          { label: "سرمایه‌گذاری", tone: "invest" },
                          { label: "انتخابی", tone: "selective" },
                          { label: "برداشت", tone: "harvest" },
                          { label: "انتخابی", tone: "selective" },
                          { label: "برداشت", tone: "harvest" },
                          { label: "برداشت", tone: "harvest" },
                        ]}
                      />
                    </div>
                  );
                })}
              </div>
            ) : null}
            {pvpAverage(stored.targeting.pvp) !== null ? (
              <p className="text-sm leading-body tabular-nums">
                میانگین PVP: {formatStrategyNumberFa(pvpAverage(stored.targeting.pvp) ?? 0)} از ۱۰
              </p>
            ) : null}
            {stored.targeting.bcgProducts.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {stored.targeting.bcgProducts.map((product) => (
                  <li key={product.name} className="text-sm leading-body">
                    {product.name} · {bcgQuadrantLabels[product.quadrant]} · {bcgRecommendedStrategies[product.quadrant]}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <SourceRow meta={stored.targeting} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("positioning") && stored.positioning ? (
        <Card>
          <ToolHeading toolKey="positioning" />
          <div className="mt-field flex flex-col gap-3">
            <TextBlock label="پیشنهاد فروش منحصربه‌فرد" value={stored.positioning.usp} />
            <TextBlock label="بیانیه جایگاه" value={stored.positioning.statement} />
            {stored.positioning.valuePrice ? (
              <TextBlock label="ماتریس ارزش-قیمت" value={valuePriceLabels[stored.positioning.valuePrice]} />
            ) : null}
            {stored.positioning.strategyClock ? (
              <TextBlock
                label="ساعت استراتژی"
                value={`${strategyClockCatalog[stored.positioning.strategyClock].title} — ${strategyClockCatalog[stored.positioning.strategyClock].definitionAndRole}`}
              />
            ) : null}
            <TextBlock label="یادداشت ساعت استراتژی" value={stored.positioning.clockNote} />
          </div>
          <SourceRow meta={stored.positioning} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("generic") && stored.generic ? (
        <Card>
          <ToolHeading toolKey="generic" />
          <div className="mt-field flex flex-col gap-3">
            {stored.generic.direction ? (
              <TextBlock label="جهت اصلی" value={genericDirectionLabels[stored.generic.direction]} />
            ) : null}
            <TextBlock label="تشریح" value={stored.generic.narrative} />
          </div>
          <SourceRow meta={stored.generic} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("competitive") && stored.competitive ? (
        <Card>
          <ToolHeading toolKey="competitive" />
          <div className="mt-field flex flex-col gap-3">
            {stored.competitive.role ? (
              <TextBlock label="نقش بازار" value={competitiveRoleLabels[stored.competitive.role]} />
            ) : null}
            {stored.competitive.offensive.length > 0 ? (
              <TextBlock
                label="اقدامات تهاجمی"
                value={stored.competitive.offensive.map((item) => offensiveTacticLabels[item]).join("، ")}
              />
            ) : null}
            {stored.competitive.defensive.length > 0 ? (
              <TextBlock
                label="اقدامات تدافعی"
                value={stored.competitive.defensive.map((item) => defensiveTacticLabels[item]).join("، ")}
              />
            ) : null}
            <TextBlock label="یادداشت" value={stored.competitive.note} />
          </div>
          <SourceRow meta={stored.competitive} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("swot") && stored.swot ? (
        <Card>
          <ToolHeading toolKey="swot" />
          <div className="mt-field grid gap-3 sm:grid-cols-2">
            <TextBlock label="قوت" value={stored.swot.strengths.join("\n")} />
            <TextBlock label="ضعف" value={stored.swot.weaknesses.join("\n")} />
            <TextBlock label="فرصت" value={stored.swot.opportunities.join("\n")} />
            <TextBlock label="تهدید" value={stored.swot.threats.join("\n")} />
          </div>
          <div className="mt-field flex flex-col gap-3">
            <TextBlock label="SO تهاجمی" value={stored.swot.so} />
            <TextBlock label="WO بازنگری / تنوع" value={stored.swot.wo} />
            <TextBlock label="ST رقابتی" value={stored.swot.st} />
            <TextBlock label="WT تدافعی" value={stored.swot.wt} />
          </div>
          <SourceRow meta={stored.swot} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("space") && stored.space ? (
        <Card>
          <ToolHeading toolKey="space" />
          <div className="mt-field grid gap-3 sm:grid-cols-2">
            {(["fs", "is", "es", "ca"] as const).map((dimension) => (
              <div key={dimension}>
                <p className="text-xs font-medium leading-label text-muted-foreground">
                  {spaceDimensionLabels[dimension]}
                </p>
                <ul className="mt-1 flex flex-col gap-1">
                  {stored.space?.factors[dimension].map((factor) => {
                    const def = spaceFactors[dimension].find((item) => item.key === factor.key);
                    return (
                      <li key={factor.key} className="text-sm leading-body tabular-nums">
                        {def?.title ?? factor.key}: {formatStrategyNumberFa(factor.score, 0)}
                      </li>
                    );
                  })}
                </ul>
                {space?.averages[dimension] !== null && space ? (
                  <p className="mt-1 text-xs font-medium leading-label text-muted-foreground tabular-nums">
                    میانگین: {formatStrategyNumberFa(space.averages[dimension] ?? 0)}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
          {space?.x !== null && space?.y !== null && space?.quadrant ? (
            <div className="mt-field">
              <SpaceChart x={space.x} y={space.y} quadrant={space.quadrant} />
              <p className="mt-2 text-sm leading-body">ربع استراتژیک: {spaceQuadrantLabels[space.quadrant]}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm leading-body text-muted-foreground">برای محاسبه SPACE هر چهار بُعد باید امتیاز داشته باشند.</p>
          )}
          <SourceRow meta={stored.space} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("ie") && stored.ie ? (
        <Card>
          <ToolHeading toolKey="ie" />
          {ie && ieScores && ieScores.ife !== null && ieScores.efe !== null ? (
            <div className="mt-field flex flex-col gap-3">
              <p className="text-sm leading-body tabular-nums">
                IFE {formatStrategyNumberFa(ieScores.ife)} · EFE {formatStrategyNumberFa(ieScores.efe)} · خانه{" "}
                {formatStrategyNumberFa(ie.cell, 0)} · {ieZoneLabels[ie.zone]}
              </p>
              <NineCellGrid
                title="شبکه ۹ خانه‌ای IE"
                activeIndex={ie.cell - 1}
                cells={[
                  { label: "۱ ساخت و رشد", tone: "grow" },
                  { label: "۲ ساخت و رشد", tone: "grow" },
                  { label: "۳ حفظ و نگهداری", tone: "hold" },
                  { label: "۴ ساخت و رشد", tone: "grow" },
                  { label: "۵ حفظ و نگهداری", tone: "hold" },
                  { label: "۶ برداشت و رهاسازی", tone: "harvest" },
                  { label: "۷ حفظ و نگهداری", tone: "hold" },
                  { label: "۸ برداشت و رهاسازی", tone: "harvest" },
                  { label: "۹ برداشت و رهاسازی", tone: "harvest" },
                ]}
              />
            </div>
          ) : (
            <p className="mt-3 text-sm leading-body text-muted-foreground">امتیاز IFE و EFE کامل نیست.</p>
          )}
          <SourceRow meta={stored.ie} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("gsm") && stored.gsm?.growth && stored.gsm.position ? (
        <Card>
          <ToolHeading toolKey="gsm" />
          <div className="mt-field flex flex-col gap-2">
            <p className="text-sm leading-body">
              رشد بازار: {gsmGrowthLabels[stored.gsm.growth]} · موقعیت رقابتی: {gsmPositionLabels[stored.gsm.position]}
            </p>
            <p className="text-sm leading-body">
              ربع {formatStrategyNumberFa(gsmQuadrant(stored.gsm.growth, stored.gsm.position), 0)}
            </p>
            <p className="text-sm leading-body">
              راهبردهای اولویت‌دار: {gsmQuadrantStrategies[gsmQuadrant(stored.gsm.growth, stored.gsm.position)].join("، ")}
            </p>
          </div>
          <SourceRow meta={stored.gsm} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("five_p") && stored.fiveP ? (
        <Card>
          <ToolHeading toolKey="five_p" />
          <ul className="mt-field flex flex-col gap-3">
            {stored.fiveP.selected.map((key) => (
              <li key={key}>
                <p className="text-sm font-semibold leading-section">{fivePCatalog[key].title}</p>
                <p className="text-xs font-medium leading-label text-muted-foreground">{fivePCatalog[key].englishTitle}</p>
                {stored.fiveP?.notes[key] ? (
                  <p className="mt-1 text-sm leading-body">{stored.fiveP.notes[key]}</p>
                ) : null}
              </li>
            ))}
          </ul>
          <SourceRow meta={stored.fiveP} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("deliberate_emergent") && stored.deliberateEmergent ? (
        <Card>
          <ToolHeading toolKey="deliberate_emergent" />
          <p className="mt-field text-sm leading-body">
            {deliberateEmergentLabels[stored.deliberateEmergent.level]}
          </p>
          <TextBlock label="توضیح" value={stored.deliberateEmergent.note} />
          <SourceRow meta={stored.deliberateEmergent} />
        </Card>
      ) : null}

      {stored.enabledTools.includes("schools") && stored.schools ? (
        <Card>
          <ToolHeading toolKey="schools" />
          <div className="mt-field flex flex-col gap-3">
            {stored.schools.items.map((item) => {
              const school = mintzbergSchools[item.key];
              return (
                <div key={item.key} className="rounded-md border border-border p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold leading-section">{school.title}</p>
                      <p className="text-xs font-medium leading-label text-muted-foreground">{school.englishTitle}</p>
                    </div>
                    <IndicatorDefinition
                      title="تعریف، فرض اصلی و زمان کاربرد مکتب"
                      englishTitle={school.englishTitle}
                      definition={school.definitionAndRole}
                    />
                  </div>
                  <p className="mt-2 text-sm leading-body tabular-nums">تناسب: {formatStrategyNumberFa(item.fit, 0)} از ۵</p>
                  {item.note ? <p className="mt-1 text-sm leading-body">{item.note}</p> : null}
                  <SourceRow meta={item} />
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
