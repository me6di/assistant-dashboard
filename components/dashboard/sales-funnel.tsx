"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Card,
  Flex,
  FunnelChart,
  Grid,
  List,
  ListItem,
  Metric,
  ProgressBar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  Text,
  Title,
  Tracker,
} from "@tremor/react";

import type { SavedGoal } from "@/lib/goal-schema";
import {
  FUNNEL_STAGES,
  buildSalesFunnel,
  type FunnelStageId,
  type FunnelStageSnapshot,
} from "@/lib/sales-funnel";

const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

function formatFaNumber(value: number): string {
  const negative = value < 0;
  const rounded = Math.round(Math.abs(value)).toString();
  const digits = rounded.replace(/\d/g, (digit) => persianDigits[Number(digit)] ?? digit);
  return `${negative ? "−" : ""}${digits}`;
}

const formatCount = (value: number) => `${formatFaNumber(value)} هدف`;

const formatPercent = (value: number) => `${formatFaNumber(value)}٪`;

function formatTargetValue(value: string): string {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return value;
  return numeric.toLocaleString("fa-IR", { maximumFractionDigits: 2 });
}

function trackerBlocks(stages: FunnelStageSnapshot[]) {
  return stages.flatMap((stage) => {
    const slots = Math.max(stage.count, 1);
    return Array.from({ length: slots }, (_, index) => ({
      key: `${stage.id}-${index}`,
      color: stage.count === 0 ? "gray" : stage.color,
      tooltip:
        stage.count === 0
          ? `${stage.name} (${stage.nameEn}): بدون هدف`
          : `${stage.name}: ${stage.goals[index]?.smartGoal ?? ""}`,
    }));
  });
}

function formatDeadline(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("fa-IR-u-nu-latn", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  })
    .format(date)
    .replace(/\d/g, (digit) => persianDigits[Number(digit)] ?? digit);
}

const stageIds = new Map<string, FunnelStageId>(FUNNEL_STAGES.map((stage) => [stage.name, stage.id]));

const tremorColorClasses =
  "text-blue-500 bg-blue-500 border-blue-500 text-slate-500 bg-slate-500 border-slate-500 text-cyan-500 bg-cyan-500 border-cyan-500 text-violet-500 bg-violet-500 border-violet-500 text-amber-500 bg-amber-500 border-amber-500 text-emerald-500 bg-emerald-500 border-emerald-500 text-gray-500 bg-gray-500 border-gray-500";

function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

function stageFromChart(
  value: { [key: string]: number | string } | null | undefined,
): FunnelStageId | null {
  const label = value?.name ?? value?.stage;
  if (typeof label !== "string") return null;
  return stageIds.get(label) ?? null;
}

export function SalesFunnel({
  goals,
  warning,
}: {
  goals: SavedGoal[];
  warning: string | null;
}) {
  const stages = buildSalesFunnel(goals);
  const [selectedId, setSelectedId] = useState<FunnelStageId | null>(null);
  const selected = stages.find((stage) => stage.id === selectedId) ?? null;
  const covered = stages.filter((stage) => stage.count > 0).length;
  const purchase = stages.find((stage) => stage.id === "purchase");
  const purchaseShare = purchase?.share ?? 0;
  const axisMax = Math.max(...stages.map((stage) => stage.count), 1);
  const chartsReady = useMounted();
  const visibleGoals = selected ? selected.goals : stages.flatMap((stage) => stage.goals);
  const funnelData = stages.map((stage) => ({ name: stage.name, value: stage.count }));
  const barData = stages.map((stage) => ({ stage: stage.name, اهداف: stage.count }));

  function toggleStage(stageId: FunnelStageId | null) {
    if (!stageId) {
      setSelectedId(null);
      return;
    }
    setSelectedId((current) => (current === stageId ? null : stageId));
  }

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold">قیف فروش</h2>
        <p className="mt-1 max-w-3xl text-sm text-zinc-500">
          هر هدف SMART از روی متن smartGoal و metric دسته‌بندی می‌شود. ترافیک و بازدید در آگاهی،
          لید در ایجاد علاقه، و فروش، تبدیل و درآمد در خرید قرار می‌گیرند. هدف بدون کلیدواژه در
          بررسی می‌ماند.
        </p>
      </div>

      {warning ? <p className="text-sm text-red-600">{warning}</p> : null}

      <Grid numItemsMd={2} numItemsLg={4} className="gap-4">
        <Card>
          <Text>اهداف داخل قیف</Text>
          <Metric>{formatFaNumber(goals.length)}</Metric>
        </Card>
        <Card>
          <Text>مراحل دارای هدف</Text>
          <Metric>{formatFaNumber(covered)}</Metric>
          <Text>از ۶ مرحله</Text>
        </Card>
        <Card>
          <Text>سهم مرحلهٔ خرید</Text>
          <Metric>{formatPercent(purchaseShare)}</Metric>
        </Card>
        <Card>
          <Text>خروجی خرید</Text>
          <Metric>{formatCount(purchase?.count ?? 0)}</Metric>
        </Card>
      </Grid>

      <Grid numItemsLg={2} className="gap-4">
        <Card>
          <Title>شماتیک قیف</Title>
          <Text className="mt-1">ارتفاع هر پله نسبت به شلوغ‌ترین مرحله سنجیده می‌شود.</Text>
          <div className="hidden" aria-hidden>
            <span className={tremorColorClasses} />
          </div>
          <style>{`
            .sales-funnel-chart .truncate { overflow: visible; text-overflow: clip; }
            .sales-funnel-bars .recharts-bar-rectangle rect { fill: #2563eb; }
          `}</style>
          {chartsReady ? (
            <div className="sales-funnel-chart">
              <FunnelChart
                className="mt-6 h-80"
                data={goals.length === 0 ? [] : funnelData}
                variant="center"
                evolutionGradient
                gradient={false}
                showYAxis={false}
                showXAxis={false}
                showGridLines={false}
                showArrow={false}
                barGap="8%"
                showTooltip
                color="blue"
                valueFormatter={formatCount}
                noDataText="هنوز هدفی ذخیره نشده است."
                onValueChange={(value) => toggleStage(stageFromChart(value))}
              />
              <div dir="ltr" className="grid grid-cols-2 gap-y-1 text-center text-xs text-zinc-500 sm:grid-cols-3 lg:grid-cols-6">
                {stages.map((stage) => (
                  <span key={stage.id}>{stage.name}</span>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-6 h-80" />
          )}
        </Card>
        <Card>
          <Title>پوشش شش مرحله</Title>
          <Text className="mt-1">هر خانهٔ رنگی یک هدف است؛ خانهٔ خاکستری یعنی آن پله خالی است.</Text>
          <Tracker data={trackerBlocks(stages)} className="mt-6" />
          <List className="mt-4">
            {stages.map((stage) => (
              <ListItem
                key={stage.id}
                className={`cursor-pointer ${stage.id === selectedId ? "font-medium" : ""}`}
                onClick={() => toggleStage(stage.id)}
              >
                <span>
                  {stage.name}
                  <span className="ms-2 text-zinc-500">{stage.nameEn}</span>
                </span>
                <span>
                  {formatCount(stage.count)}
                  <span className="ms-2 text-zinc-500">{formatPercent(stage.share)}</span>
                </span>
              </ListItem>
            ))}
          </List>
        </Card>
      </Grid>

      <div className="flex flex-col gap-4">
        <Card>
          <Title>حجم هر مرحله</Title>
          <Text className="mt-1">برای مقایسهٔ مستقیم تعداد هدف‌ها بین پله‌ها.</Text>
          {chartsReady ? (
            <div className="sales-funnel-bars mt-6">
              <BarChart
                className="h-72"
                data={barData}
                index="stage"
                categories={["اهداف"]}
                colors={["blue"]}
                yAxisWidth={72}
                minValue={0}
                maxValue={axisMax}
                allowDecimals={false}
                showAnimation
                valueFormatter={formatCount}
                noDataText="هنوز هدفی ذخیره نشده است."
                onValueChange={(value) => toggleStage(stageFromChart(value))}
              />
            </div>
          ) : (
            <div className="mt-6 h-80" />
          )}
        </Card>
      </div>

      <Grid numItemsMd={2} numItemsLg={3} className="gap-4">
        {stages.map((stage) => (
          <StageCard
            key={stage.id}
            stage={stage}
            selected={stage.id === selectedId}
            onSelect={() => toggleStage(stage.id)}
          />
        ))}
      </Grid>

      <Card>
        <Flex>
          <div>
            <Title>جایگذاری اهداف</Title>
            <Text className="mt-1">
              {selected
                ? `${formatCount(selected.count)} در مرحلهٔ ${selected.name} (${selected.nameEn})`
                : "کلیک روی یک پله، جدول را به همان مرحله محدود می‌کند."}
            </Text>
          </div>
        </Flex>
        <Table className="mt-4">
          <TableHead>
            <TableRow>
              <TableHeaderCell>مرحله</TableHeaderCell>
              <TableHeaderCell>هدف SMART</TableHeaderCell>
              <TableHeaderCell>شاخص</TableHeaderCell>
              <TableHeaderCell>مقدار</TableHeaderCell>
              <TableHeaderCell>مهلت</TableHeaderCell>
              <TableHeaderCell>مبنا</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleGoals.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <Text>
                    {warning
                      ? "تا وقتی خواندن اهداف ممکن شود، جایگذاری‌ها اینجا نمی‌آید."
                      : goals.length === 0
                        ? "پایگاه داده هنوز هدف SMART ندارد."
                        : "در این مرحله هدفی طبقه‌بندی نشده است."}
                  </Text>
                </TableCell>
              </TableRow>
            ) : (
              visibleGoals.map((goal) => {
                const stage = stages.find((item) => item.id === goal.stageId);
                return (
                  <TableRow key={goal.id}>
                    <TableCell>
                      {stage?.name}{" "}
                      <span className="text-zinc-500">({stage?.nameEn})</span>
                    </TableCell>
                    <TableCell>{goal.smartGoal}</TableCell>
                    <TableCell>{goal.metric}</TableCell>
                    <TableCell>{formatTargetValue(goal.targetValue)}</TableCell>
                    <TableCell suppressHydrationWarning>{formatDeadline(goal.deadline)}</TableCell>
                    <TableCell>
                      {goal.matchedKeywords.length > 0
                        ? goal.matchedKeywords.join("، ")
                        : "بدون کلیدواژه؛ پیش‌فرض بررسی"}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Card>
    </section>
  );
}

function StageCard({
  stage,
  selected,
  onSelect,
}: {
  stage: FunnelStageSnapshot;
  selected: boolean;
  onSelect: () => void;
}) {
  const preview = stage.goals.slice(0, 2);
  return (
    <Card
      decoration="top"
      decorationColor={stage.color}
      className={`cursor-pointer ${selected ? "ring-2 ring-blue-500" : ""}`}
      onClick={onSelect}
    >
      <Flex alignItems="start">
        <div>
          <Text>{stage.nameEn}</Text>
          <Title className="mt-1">{stage.name}</Title>
        </div>
        <Metric>{formatFaNumber(stage.count)}</Metric>
      </Flex>
      <Text className="mt-2">{stage.summary}</Text>
      <ProgressBar value={stage.share} color={stage.color} className="mt-4" />
      <Flex className="mt-2">
        <Text>سهم از کل</Text>
        <Text>{formatPercent(stage.share)}</Text>
      </Flex>
      <Text className="mt-1">
        {stage.retention === null ? "نسبت به مرحلهٔ قبل: —" : `نسبت به مرحلهٔ قبل: ${formatPercent(stage.retention)}`}
      </Text>
      <div className="mt-3 flex flex-col gap-1">
        {preview.length === 0 ? (
          <Text>هدفی در این پله نیست.</Text>
        ) : (
          preview.map((goal) => (
            <Text key={goal.id} className="truncate">
              {goal.smartGoal}
            </Text>
          ))
        )}
        {stage.goals.length > preview.length ? (
          <Text>و {formatFaNumber(stage.goals.length - preview.length)} هدف دیگر</Text>
        ) : null}
      </div>
    </Card>
  );
}
