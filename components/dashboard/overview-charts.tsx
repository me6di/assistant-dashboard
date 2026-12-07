"use client";

import { AreaChart, BarChart, Card, Grid, Metric, Text, Title } from "@tremor/react";

import { useClientReady } from "@/hooks/use-client-ready";

const revenue = [
  { month: "فروردین", درآمد: 42, هزینه: 28 },
  { month: "اردیبهشت", درآمد: 48, هزینه: 30 },
  { month: "خرداد", درآمد: 45, هزینه: 31 },
  { month: "تیر", درآمد: 61, هزینه: 34 },
  { month: "مرداد", درآمد: 58, هزینه: 36 },
  { month: "شهریور", درآمد: 72, هزینه: 39 },
];

const channels = [
  { channel: "سایت", فروش: 38 },
  { channel: "اینستاگرام", فروش: 27 },
  { channel: "حضوری", فروش: 21 },
  { channel: "همکاران", فروش: 14 },
];

const millions = (value: number) => `${value.toLocaleString("fa-IR")} میلیون`;

export function OverviewCharts() {
  const chartsReady = useClientReady();
  return (
    <div className="mehra-overview flex flex-col gap-field">
      <div>
        <h2 className="text-lg font-semibold leading-section">شاخص‌های نمونه</h2>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          درآمد، حاشیه و کانال‌ها تا اتصال دادهٔ مالی، نمونه هستند.
        </p>
      </div>
      <Grid numItemsMd={3} className="gap-4">
        <Card>
          <Text>درآمد شش‌ماهه</Text>
          <Metric className="text-3xl font-bold tabular-nums leading-kpi text-foreground">{millions(326)}</Metric>
        </Card>
        <Card>
          <Text>حاشیهٔ تقریبی</Text>
          <Metric className="text-3xl font-bold tabular-nums leading-kpi text-foreground">۳۹٪</Metric>
        </Card>
        <Card>
          <Text>سفارش‌ها</Text>
          <Metric className="text-3xl font-bold tabular-nums leading-kpi text-foreground">۱٬۲۴۰</Metric>
        </Card>
      </Grid>
      <Grid numItemsLg={2} className="gap-4">
        <Card>
          <Title>روند درآمد و هزینه</Title>
          {chartsReady ? (
            <AreaChart
              className="mt-4 h-72"
              data={revenue}
              index="month"
              categories={["درآمد", "هزینه"]}
              colors={["blue", "amber"]}
              valueFormatter={millions}
              yAxisWidth={88}
              showAnimation
            />
          ) : (
            <div className="mt-4 h-72" />
          )}
        </Card>
        <Card>
          <Title>فروش به تفکیک کانال</Title>
          {chartsReady ? (
            <BarChart
              className="mt-4 h-72"
              data={channels}
              index="channel"
              categories={["فروش"]}
              colors={["emerald"]}
              valueFormatter={millions}
              yAxisWidth={88}
              showAnimation
            />
          ) : (
            <div className="mt-4 h-72" />
          )}
        </Card>
      </Grid>
    </div>
  );
}
