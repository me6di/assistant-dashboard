import { IndicatorDefinition } from "@/components/profile/indicator-definition";
import { MicroSourceBadge, MicroSourceLinks } from "@/components/micro/micro-source-badge";
import { PositioningMap } from "@/components/micro/positioning-map";
import { VanWestendorpRange } from "@/components/micro/van-westendorp-range";
import { Card } from "@/components/ui/card";
import { formatUtcTimestamp } from "@/lib/dates";
import {
  ansoffPriorityLabels,
  bcgQuadrant,
  bcgQuadrantLabels,
  compactMicroSourceUrls,
  formatMicroAverageFa,
  formatMicroNumberFa,
  hasFilledMicroData,
  microConditionFromAverage,
  microConditionFromLevel,
  microConditionLabels,
  microConditionTone,
  microIndicatorAverage,
  microIndicatorGroups,
  microLevelLabels,
  microModels,
  microQuestionAverage,
  microQuestionSections,
  parsePriceNumber,
  plcStageLabels,
  readMicroContext,
  readStoredMicroIndicator,
  readStoredMicroQuestion,
  type AnsoffPriority,
  type MicroCondition,
  type MicroLevel,
  type PlcStage,
  type StoredMicroData,
} from "@/lib/micro-framework";

function ConditionBadge({ condition }: { condition: MicroCondition }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${microConditionTone(condition)}`}
    >
      {microConditionLabels[condition]}
    </span>
  );
}

function asText(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return typeof value === "string" ? value.trim() : "";
}

function FieldList({ rows }: { rows: Array<{ label: string; value: string }> }) {
  const filled = rows.filter((row) => row.value);
  if (filled.length === 0) {
    return <p className="mt-3 text-sm leading-body text-muted-foreground">جزئیاتی ثبت نشده است.</p>;
  }
  return (
    <dl className="mt-field flex flex-col gap-3">
      {filled.map((row) => (
        <div key={row.label}>
          <dt className="text-xs font-medium leading-label text-muted-foreground">{row.label}</dt>
          <dd className="mt-1 text-sm leading-body whitespace-pre-wrap">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MicroEnvironmentView({
  stored,
  fallbackIndustry = "",
  fallbackMix,
}: {
  stored: StoredMicroData | null;
  fallbackIndustry?: string;
  fallbackMix?: {
    product: string;
    price: string;
    place: string;
    promotion: string;
    people: string;
    process: string;
    physicalEvidence: string;
  } | null;
}) {
  if (!hasFilledMicroData(stored)) {
    const mixFilled = fallbackMix
      ? Object.values(fallbackMix).some((value) => value.trim().length > 0)
      : false;
    if (!mixFilled) {
      return (
        <Card>
          <h2 className="text-base font-semibold leading-section">محیط خرد</h2>
          <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>
        </Card>
      );
    }
    return (
      <Card>
        <h2 className="text-base font-semibold leading-section">محیط خرد</h2>
        <p className="mt-2 text-sm leading-body text-muted-foreground">
          داده ساخت‌یافته هنوز ثبت نشده است. خلاصه متنی قبلی آمیخته بازاریابی:
        </p>
        <FieldList
          rows={[
            { label: "محصول", value: fallbackMix?.product ?? "" },
            { label: "قیمت", value: fallbackMix?.price ?? "" },
            { label: "مکان", value: fallbackMix?.place ?? "" },
            { label: "ترویج", value: fallbackMix?.promotion ?? "" },
            { label: "افراد", value: fallbackMix?.people ?? "" },
            { label: "فرآیند", value: fallbackMix?.process ?? "" },
            { label: "شواهد فیزیکی", value: fallbackMix?.physicalEvidence ?? "" },
          ]}
        />
      </Card>
    );
  }

  const context = readMicroContext(stored, fallbackIndustry);
  const questionAverage = microQuestionAverage(stored);
  const indicatorAverage = microIndicatorAverage(stored);
  const questionCondition = microConditionFromAverage(questionAverage);
  const indicatorCondition = microConditionFromAverage(indicatorAverage);

  return (
    <div className="flex flex-col gap-section">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold leading-section">خلاصه محیط خرد</h2>
            <p className="mt-2 text-sm leading-body">
              کشور مورد نظر: {context.country}
              {context.industry ? ` · نوع صنعت: ${context.industry}` : ""}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            {questionAverage !== null && questionCondition ? (
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tabular-nums leading-body">
                  سوالات {formatMicroAverageFa(questionAverage)} از ۵
                </span>
                <ConditionBadge condition={questionCondition} />
              </div>
            ) : null}
            {indicatorAverage !== null && indicatorCondition ? (
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tabular-nums leading-body">
                  شاخص‌ها {formatMicroAverageFa(indicatorAverage)} از ۵
                </span>
                <ConditionBadge condition={indicatorCondition} />
              </div>
            ) : null}
          </div>
        </div>
      </Card>

      {microQuestionSections.map((section) => {
        const selected = section.questions.filter((question) =>
          Boolean(readStoredMicroQuestion(stored, section.key, question.key)),
        );
        if (selected.length === 0) return null;
        return (
          <Card key={section.key}>
            <h3 className="text-base font-semibold leading-section">{section.title}</h3>
            <ul className="mt-field flex flex-col gap-3">
              {selected.map((question) => {
                const item = readStoredMicroQuestion(stored, section.key, question.key);
                if (!item) return null;
                const condition = microConditionFromLevel(item.level);
                const sourceUrls = compactMicroSourceUrls(item.sourceUrls);
                return (
                  <li key={question.key} className="rounded-lg border border-border p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-1">
                        <p className="text-sm leading-body">{question.title}</p>
                        {question.definitionAndRole ? (
                          <IndicatorDefinition
                            title={question.title}
                            englishTitle={question.englishTitle}
                            definition={question.definitionAndRole}
                          />
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <MicroSourceBadge sourceType={item.sourceType ?? "manual"} />
                        {condition ? <ConditionBadge condition={condition} /> : null}
                      </div>
                    </div>
                    <p className="mt-1 text-xs font-medium leading-label text-muted-foreground tabular-nums">
                      سطح {formatMicroNumberFa(item.level)} ·{" "}
                      {microLevelLabels[item.level as MicroLevel]}
                    </p>
                    {item.answer ? (
                      <p className="mt-2 text-sm leading-body whitespace-pre-wrap">{item.answer}</p>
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
                    <MicroSourceLinks urls={sourceUrls} />
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}

      {microIndicatorGroups.map((group) => {
        const selected = group.indicators.filter((indicator) =>
          Boolean(readStoredMicroIndicator(stored, group.key, indicator.key)),
        );
        if (selected.length === 0) return null;
        return (
          <Card key={group.key}>
            <h3 className="text-base font-semibold leading-section">{group.title}</h3>
            <ul className="mt-field flex flex-col gap-3">
              {selected.map((indicator) => {
                const item = readStoredMicroIndicator(stored, group.key, indicator.key);
                if (!item) return null;
                const condition = microConditionFromLevel(item.level);
                const sourceUrls = compactMicroSourceUrls(item.sourceUrls);
                return (
                  <li key={indicator.key} className="rounded-lg border border-border p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-1">
                        <p className="text-sm leading-body">{indicator.title}</p>
                        {indicator.definitionAndRole ? (
                          <IndicatorDefinition
                            title={indicator.title}
                            englishTitle={indicator.englishTitle}
                            definition={indicator.definitionAndRole}
                          />
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <MicroSourceBadge sourceType={item.sourceType ?? "manual"} />
                        {condition ? <ConditionBadge condition={condition} /> : null}
                      </div>
                    </div>
                    {item.value ? (
                      <p className="mt-1 text-sm font-semibold leading-body tabular-nums">
                        {item.value}
                      </p>
                    ) : null}
                    <p className="mt-1 text-xs font-medium leading-label text-muted-foreground tabular-nums">
                      سطح {formatMicroNumberFa(item.level)} ·{" "}
                      {microLevelLabels[item.level as MicroLevel]}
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
                    <MicroSourceLinks urls={sourceUrls} />
                  </li>
                );
              })}
            </ul>
          </Card>
        );
      })}

      {microModels.map((model) => {
        const storedModel = stored?.models?.[model.key];
        if (!storedModel) return null;
        const fields = storedModel.fields;
        return (
          <Card key={model.key}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-1">
                <h3 className="text-base font-semibold leading-section">{model.title}</h3>
                <IndicatorDefinition
                  title={model.title}
                  englishTitle={model.englishTitle}
                  definition={model.definitionAndRole}
                />
              </div>
              <MicroSourceBadge sourceType={storedModel.sourceType ?? "manual"} />
            </div>
            <ModelBody modelKey={model.key} fields={fields} />
            {storedModel.sourceNote ? (
              <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
                استناد منبع: {storedModel.sourceNote}
              </p>
            ) : null}
            {storedModel.updatedAtUtc ? (
              <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                زمان ثبت: {formatUtcTimestamp(storedModel.updatedAtUtc)}
              </p>
            ) : null}
            <MicroSourceLinks urls={compactMicroSourceUrls(storedModel.sourceUrls)} />
          </Card>
        );
      })}
    </div>
  );
}

function ModelBody({
  modelKey,
  fields,
}: {
  modelKey: (typeof microModels)[number]["key"];
  fields: Record<string, unknown>;
}) {
  if (modelKey === "four_p_four_c") {
    return (
      <FieldList
        rows={[
          { label: "محصول", value: asText(fields.product) },
          { label: "نیاز مشتری", value: asText(fields.customerNeed) },
          { label: "قیمت", value: asText(fields.price) },
          { label: "هزینه مشتری", value: asText(fields.customerCost) },
          { label: "مکان", value: asText(fields.place) },
          { label: "راحتی دسترسی", value: asText(fields.convenience) },
          { label: "ترویج", value: asText(fields.promotion) },
          { label: "ارتباطات", value: asText(fields.communication) },
        ]}
      />
    );
  }
  if (modelKey === "swot") {
    return (
      <FieldList
        rows={[
          { label: "نقاط قوت", value: asText(fields.strengths) },
          { label: "نقاط ضعف", value: asText(fields.weaknesses) },
          { label: "فرصت‌ها", value: asText(fields.opportunities) },
          { label: "تهدیدها", value: asText(fields.threats) },
        ]}
      />
    );
  }
  if (modelKey === "ansoff") {
    const priority = (value: unknown) =>
      value === "primary" || value === "secondary" || value === "watch"
        ? ansoffPriorityLabels[value as AnsoffPriority]
        : "";
    return (
      <FieldList
        rows={[
          {
            label: "نفوذ در بازار",
            value: [priority(fields.marketPenetrationPriority), asText(fields.marketPenetrationNote)]
              .filter(Boolean)
              .join(" — "),
          },
          {
            label: "توسعه محصول",
            value: [priority(fields.productDevelopmentPriority), asText(fields.productDevelopmentNote)]
              .filter(Boolean)
              .join(" — "),
          },
          {
            label: "توسعه بازار",
            value: [priority(fields.marketDevelopmentPriority), asText(fields.marketDevelopmentNote)]
              .filter(Boolean)
              .join(" — "),
          },
          {
            label: "تنوع‌بخشی",
            value: [priority(fields.diversificationPriority), asText(fields.diversificationNote)]
              .filter(Boolean)
              .join(" — "),
          },
        ]}
      />
    );
  }
  if (modelKey === "bcg") {
    const products = Array.isArray(fields.products) ? fields.products : [];
    return (
      <div className="mt-field grid gap-3 sm:grid-cols-2">
        {(["star", "question", "cash_cow", "dog"] as const).map((quadrant) => {
          const items = products.filter((item) => {
            if (!item || typeof item !== "object") return false;
            const row = item as Record<string, unknown>;
            const growth = parsePriceNumber(row.marketGrowth);
            const share = parsePriceNumber(row.relativeShare);
            if (growth === null || share === null) return false;
            return bcgQuadrant(growth, share) === quadrant;
          });
          return (
            <section key={quadrant} className="rounded-lg border border-border p-3">
              <h4 className="text-sm font-semibold leading-section">{bcgQuadrantLabels[quadrant]}</h4>
              {items.length === 0 ? (
                <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
                  محصولی در این خانه نیست.
                </p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {items.map((item, index) => {
                    const row = item as Record<string, unknown>;
                    return (
                      <li key={`${asText(row.name)}-${index}`} className="text-sm leading-body">
                        <span className="font-medium">{asText(row.name)}</span>
                        <span className="text-muted-foreground tabular-nums">
                          {" "}
                          · رشد {asText(row.marketGrowth)} · سهم نسبی {asText(row.relativeShare)}
                        </span>
                        {asText(row.note) ? (
                          <p className="text-xs font-medium leading-label text-muted-foreground">
                            {asText(row.note)}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    );
  }
  if (modelKey === "product_layers_fab_kano") {
    return (
      <FieldList
        rows={[
          { label: "لایه هسته", value: asText(fields.core) },
          { label: "لایه مورد انتظار", value: asText(fields.expected) },
          { label: "لایه افزوده", value: asText(fields.augmented) },
          { label: "ویژگی", value: asText(fields.feature) },
          { label: "مزیت", value: asText(fields.advantage) },
          { label: "منفعت", value: asText(fields.benefit) },
          { label: "ویژگی آستانه‌ای", value: asText(fields.threshold) },
          { label: "ویژگی عملکردی", value: asText(fields.performance) },
          { label: "ویژگی انگیزشی", value: asText(fields.excitement) },
        ]}
      />
    );
  }
  if (modelKey === "plc") {
    const stage =
      fields.stage === "introduction" ||
      fields.stage === "growth" ||
      fields.stage === "maturity" ||
      fields.stage === "decline"
        ? plcStageLabels[fields.stage as PlcStage]
        : "";
    return (
      <FieldList
        rows={[
          { label: "مرحله فعلی", value: stage },
          { label: "استراتژی متناسب", value: asText(fields.strategy) },
        ]}
      />
    );
  }
  if (modelKey === "value_chain") {
    return (
      <FieldList
        rows={[
          { label: "تدارکات داخلی", value: asText(fields.inbound) },
          { label: "عملیات", value: asText(fields.operations) },
          { label: "تدارکات خارجی", value: asText(fields.outbound) },
          { label: "بازاریابی و فروش", value: asText(fields.marketingSales) },
          { label: "خدمات", value: asText(fields.service) },
          { label: "زیرساخت", value: asText(fields.infrastructure) },
          { label: "منابع انسانی", value: asText(fields.hr) },
          { label: "توسعه فناوری", value: asText(fields.technology) },
          { label: "تأمین", value: asText(fields.procurement) },
        ]}
      />
    );
  }
  if (modelKey === "positioning") {
    const competitors = Array.isArray(fields.competitors)
      ? fields.competitors
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const row = item as Record<string, unknown>;
            const priceScore = parsePriceNumber(row.priceScore);
            const qualityScore = parsePriceNumber(row.qualityScore);
            const name = asText(row.name);
            if (!name || priceScore === null || qualityScore === null) return null;
            return { name, priceScore, qualityScore };
          })
          .filter((item): item is { name: string; priceScore: number; qualityScore: number } =>
            Boolean(item),
          )
      : [];
    const ourPrice = parsePriceNumber(fields.ourPriceScore);
    const ourQuality = parsePriceNumber(fields.ourQualityScore);
    return (
      <div className="mt-field flex flex-col gap-field">
        <FieldList
          rows={[
            { label: "بخش‌بندی جمعیت‌شناختی", value: asText(fields.demographic) },
            { label: "بخش‌بندی جغرافیایی", value: asText(fields.geographic) },
            { label: "بخش‌بندی روان‌شناختی", value: asText(fields.psychographic) },
            { label: "بخش‌بندی رفتاری", value: asText(fields.behavioral) },
          ]}
        />
        <PositioningMap
          ours={
            ourPrice !== null && ourQuality !== null
              ? { priceScore: ourPrice, qualityScore: ourQuality }
              : null
          }
          competitors={competitors}
        />
      </div>
    );
  }
  if (modelKey === "van_westendorp") {
    return (
      <div className="mt-field flex flex-col gap-field">
        <FieldList
          rows={[
            { label: "خیلی ارزان", value: asText(fields.tooCheap) },
            { label: "ارزان / به‌صرفه", value: asText(fields.cheap) },
            { label: "گران", value: asText(fields.expensive) },
            { label: "خیلی گران", value: asText(fields.tooExpensive) },
          ]}
        />
        <VanWestendorpRange
          tooCheap={fields.tooCheap}
          cheap={fields.cheap}
          expensive={fields.expensive}
          tooExpensive={fields.tooExpensive}
        />
      </div>
    );
  }
  return (
    <FieldList
      rows={[
        { label: "هدف", value: asText(fields.mission) },
        { label: "بودجه", value: asText(fields.money) },
        { label: "پیام", value: asText(fields.message) },
        { label: "رسانه", value: asText(fields.media) },
        { label: "سنجش", value: asText(fields.measure) },
        { label: "آگاهی", value: asText(fields.awareness) },
        { label: "علاقه", value: asText(fields.interest) },
        { label: "تمایل", value: asText(fields.desire) },
        { label: "اقدام", value: asText(fields.action) },
      ]}
    />
  );
}
