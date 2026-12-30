import Link from "next/link";
import { connection } from "next/server";

import { MicroEnvironmentView } from "@/components/micro/micro-environment-view";
import { PestelProfileCard, PorterProfileCard } from "@/components/profile/strategy-profile-cards";
import { PrintReportButton } from "@/components/reports/print-report-button";
import {
  ExecutiveSummarySection,
  ReportSummaryProvider,
  RunExecutiveSummaryButton,
} from "@/components/reports/report-summary";
import { FeasibilityBadge } from "@/components/finance/finance-badges";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { campaignStatusLabels } from "@/lib/campaign-schema";
import { formatUtcCalendar, formatUtcCalendarOrDash, formatUtcDate } from "@/lib/dates";
import { formatCount, formatMoney, formatPercent, formatRatio } from "@/lib/finance-format";
import type { ExecutiveReport, ReportMix, ReportPestel, ReportPorter } from "@/lib/report-schema";
import { getExecutiveReport } from "@/lib/reports";
import { hasFilledMicroData } from "@/lib/micro-framework";
import { hasFilledPestelIndicators } from "@/lib/strategy-frameworks";
import {
  calculateSpace,
  genericDirectionLabels,
  gsmQuadrant,
  gsmQuadrantStrategies,
  hasFilledStrategyData,
  ieCell,
  ieZoneLabels,
  mintzbergSchools,
  resolveIeScores,
  spaceQuadrantLabels,
  strategyClockCatalog,
  type StoredStrategyData,
} from "@/lib/strategy-module-framework";
import { surveyStatusLabels } from "@/lib/survey-schema";

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="report-card">
      <p className="text-xs font-medium leading-label text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-bold leading-kpi tabular-nums">{value}</p>
    </Card>
  );
}

function textOrDash(value: string) {
  return value.trim() ? value : "—";
}

function ProfileFields({ rows }: { rows: Array<{ label: string; value: string }> }) {
  const filled = rows.some((row) => row.value.trim().length > 0 && row.value !== "—");
  if (!filled) {
    return <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>;
  }

  return (
    <dl className="mt-field flex flex-col gap-3">
      {rows.map((row) => (
        <div key={row.label}>
          <dt className="text-xs font-medium leading-label text-muted-foreground">{row.label}</dt>
          <dd className="mt-1 text-sm leading-body whitespace-pre-wrap">{textOrDash(row.value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function PestelCard({
  pestel,
  industry,
}: {
  pestel: ReportPestel | null;
  industry: string;
}) {
  if (pestel && (hasFilledPestelIndicators(pestel.indicators) || pestel.indicators?.macroContext)) {
    return (
      <div className="report-card">
        <PestelProfileCard
          summaries={{
            political: pestel.political,
            economic: pestel.economic,
            social: pestel.social,
            technological: pestel.technological,
            environmental: pestel.environmental,
            legal: pestel.legal,
          }}
          indicators={pestel.indicators}
          fallbackIndustry={industry}
        />
      </div>
    );
  }

  return (
    <Card className="report-card">
      <h3 className="text-base font-semibold leading-section">محیط کلان (PESTEL)</h3>
      <p className="mt-2 text-sm leading-body">
        کشور مورد نظر: {pestel?.indicators?.macroContext?.country ?? "ایران"}
        {` · نوع صنعت: ${pestel?.indicators?.macroContext?.industry || industry}`}
      </p>
      {pestel ? (
        <ProfileFields
          rows={[
            { label: "سیاسی", value: pestel.political },
            { label: "اقتصادی", value: pestel.economic },
            { label: "اجتماعی", value: pestel.social },
            { label: "فناوری", value: pestel.technological },
            { label: "زیست‌محیطی", value: pestel.environmental },
            { label: "قانونی", value: pestel.legal },
          ]}
        />
      ) : (
        <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>
      )}
    </Card>
  );
}

function PorterCard({ porter }: { porter: ReportPorter | null }) {
  if (porter) {
    return (
      <div className="report-card">
        <PorterProfileCard
          scores={{
            rivalry: porter.rivalry,
            newEntrantsThreat: porter.newEntrantsThreat,
            substitutesThreat: porter.substitutesThreat,
            buyerPower: porter.buyerPower,
            supplierPower: porter.supplierPower,
          }}
          indicators={porter.indicators}
        />
      </div>
    );
  }

  return (
    <Card className="report-card">
      <h3 className="text-base font-semibold leading-section">پنج نیروی پورتر</h3>
      <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>
    </Card>
  );
}

function MixCard({ mix, industry }: { mix: ReportMix | null; industry: string }) {
  if (mix && hasFilledMicroData(mix.structuredData)) {
    return (
      <div className="report-card">
        <MicroEnvironmentView
          stored={mix.structuredData}
          fallbackIndustry={industry}
          fallbackMix={mix}
        />
      </div>
    );
  }

  return (
    <Card className="report-card">
      <h3 className="text-base font-semibold leading-section">محیط خرد</h3>
      {mix ? (
        <ProfileFields
          rows={[
            { label: "محصول", value: mix.product },
            { label: "قیمت", value: mix.price },
            { label: "مکان", value: mix.place },
            { label: "ترویج", value: mix.promotion },
            { label: "افراد", value: mix.people },
            { label: "فرآیند", value: mix.process },
            { label: "شواهد فیزیکی", value: mix.physicalEvidence },
          ]}
        />
      ) : (
        <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>
      )}
    </Card>
  );
}

function StrategySummaryCard({ strategy }: { strategy: StoredStrategyData | null }) {
  if (!hasFilledStrategyData(strategy) || !strategy) {
    return (
      <Card className="report-card">
        <h3 className="text-base font-semibold leading-section">چکیده استراتژی و جایگاه‌یابی</h3>
        <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>
      </Card>
    );
  }

  const space = strategy.space ? calculateSpace(strategy.space.factors) : null;
  const ieScores = strategy.ie ? resolveIeScores(strategy.ie) : null;
  const ie =
    ieScores && ieScores.ife !== null && ieScores.efe !== null
      ? ieCell(ieScores.ife, ieScores.efe)
      : null;
  const gsm =
    strategy.gsm?.growth && strategy.gsm.position
      ? gsmQuadrant(strategy.gsm.growth, strategy.gsm.position)
      : null;

  return (
    <Card className="report-card">
      <h3 className="text-base font-semibold leading-section">چکیده استراتژی و جایگاه‌یابی</h3>
      <dl className="mt-field flex flex-col gap-3">
        <div>
          <dt className="text-xs font-medium leading-label text-muted-foreground">USP</dt>
          <dd className="mt-1 text-sm leading-body">{strategy.positioning?.usp || "—"}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-label text-muted-foreground">سه‌گانه رقابتی</dt>
          <dd className="mt-1 text-sm leading-body">
            {strategy.generic?.direction ? genericDirectionLabels[strategy.generic.direction] : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-label text-muted-foreground">ساعت استراتژی</dt>
          <dd className="mt-1 text-sm leading-body">
            {strategy.positioning?.strategyClock
              ? strategyClockCatalog[strategy.positioning.strategyClock].title
              : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-label text-muted-foreground">SPACE</dt>
          <dd className="mt-1 text-sm leading-body">
            {space?.quadrant ? spaceQuadrantLabels[space.quadrant] : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-label text-muted-foreground">IE</dt>
          <dd className="mt-1 text-sm leading-body">
            {ie ? `خانه ${ie.cell} · ${ieZoneLabels[ie.zone]}` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-label text-muted-foreground">GSM</dt>
          <dd className="mt-1 text-sm leading-body">
            {gsm ? `ربع ${gsm} · ${gsmQuadrantStrategies[gsm].join("، ")}` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium leading-label text-muted-foreground">مکاتب مینتزبرگ</dt>
          <dd className="mt-1 text-sm leading-body">
            {strategy.schools?.items.length
              ? strategy.schools.items.map((item) => mintzbergSchools[item.key].title).join("، ")
              : "—"}
          </dd>
        </div>
      </dl>
    </Card>
  );
}

function EmptyBlock({ children }: { children: string }) {
  return (
    <Card className="report-card">
      <p className="text-sm leading-body text-muted-foreground">{children}</p>
    </Card>
  );
}

function ReportDocument({ report, generatedOn }: { report: ExecutiveReport; generatedOn: string }) {
  const activeGoals = report.goals.filter((goal) => goal.active);

  return (
    <ReportSummaryProvider>
      <article className="report-sheet mx-auto flex w-full max-w-6xl flex-col gap-section">
        <header className="flex flex-wrap items-end justify-between gap-field">
          <div>
            <h1 className="text-2xl font-semibold leading-title">{report.name}</h1>
            <p className="mt-1 text-sm leading-body text-muted-foreground">{report.industry}</p>
            <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
              تاریخ تولید گزارش: {generatedOn}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <PrintReportButton />
            <RunExecutiveSummaryButton />
          </div>
        </header>

        <section className="grid gap-field sm:grid-cols-2 xl:grid-cols-5">
          <KpiCard label="کل اهداف" value={formatCount(report.kpis.goalCount)} />
          <KpiCard label="بودجه کل کمپین‌ها" value={formatMoney(report.kpis.plannedBudget)} />
          <KpiCard label="ROI کل کمپین‌ها" value={formatPercent(report.kpis.totalRoiPercent)} />
          <KpiCard label="مجموع پاسخ‌های نظرسنجی" value={formatCount(report.kpis.responseCount)} />
          <KpiCard
            label="طرح‌های شدنی"
            value={`${formatCount(report.kpis.feasibleStudies)} از ${formatCount(report.kpis.studyCount)}`}
          />
        </section>

        <section className="flex flex-col gap-field">
          <h2 className="text-lg font-semibold leading-section">چکیده تحلیل استراتژیک</h2>
          <div className="flex flex-col gap-field">
            <PestelCard pestel={report.pestel} industry={report.industry} />
            <PorterCard porter={report.porter} />
            <MixCard mix={report.mix} industry={report.industry} />
            <StrategySummaryCard strategy={report.strategy} />
          </div>
        </section>

        <section className="flex flex-col gap-section">
          <h2 className="text-lg font-semibold leading-section">اهداف SMART و عملکرد کمپین‌ها</h2>
          <div className="flex flex-col gap-field">
            <h3 className="text-base font-semibold leading-section">اهداف فعال</h3>
            {activeGoals.length === 0 ? (
              <EmptyBlock>هدف فعالی با مهلت امروز یا آینده ثبت نشده است.</EmptyBlock>
            ) : (
              <div className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>هدف</TableHead>
                      <TableHead>شاخص</TableHead>
                      <TableHead>مقدار هدف</TableHead>
                      <TableHead>مهلت</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeGoals.map((goal) => (
                      <TableRow key={goal.id}>
                        <TableCell className="whitespace-normal font-medium">{goal.smartGoal}</TableCell>
                        <TableCell className="whitespace-normal">{goal.metric}</TableCell>
                        <TableCell>{formatRatio(goal.targetValue)}</TableCell>
                        <TableCell>{formatUtcCalendar(goal.deadline)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-field">
            <h3 className="text-base font-semibold leading-section">عملکرد مالی کمپین‌ها</h3>
            {report.campaigns.length === 0 ? (
              <EmptyBlock>هنوز کمپینی برای این شرکت ثبت نشده است.</EmptyBlock>
            ) : (
              <div className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>کمپین</TableHead>
                      <TableHead>بودجه</TableHead>
                      <TableHead>هزینه واقعی</TableHead>
                      <TableHead>درآمد</TableHead>
                      <TableHead>ROI</TableHead>
                      <TableHead>وضعیت</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.campaigns.map((campaign) => (
                      <TableRow key={campaign.id}>
                        <TableCell className="whitespace-normal font-medium">{campaign.name}</TableCell>
                        <TableCell>{formatMoney(campaign.budget)}</TableCell>
                        <TableCell>{formatMoney(campaign.actualSpend)}</TableCell>
                        <TableCell>{formatMoney(campaign.actualRevenue)}</TableCell>
                        <TableCell>{formatPercent(campaign.roiPercent)}</TableCell>
                        <TableCell>
                          <StatusBadge
                            status={campaign.status}
                            label={campaignStatusLabels[campaign.status]}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-section">
          <h2 className="text-lg font-semibold leading-section">تحقیقات بازار و امکان‌سنجی مالی</h2>
          <div className="flex flex-col gap-field">
            <h3 className="text-base font-semibold leading-section">نظرسنجی‌ها</h3>
            {report.surveys.length === 0 ? (
              <EmptyBlock>هنوز نظرسنجی‌ای ثبت نشده است.</EmptyBlock>
            ) : (
              <div className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>عنوان</TableHead>
                      <TableHead>وضعیت</TableHead>
                      <TableHead>تعداد پاسخ</TableHead>
                      <TableHead>انقضا</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.surveys.map((survey) => (
                      <TableRow key={survey.id}>
                        <TableCell className="whitespace-normal font-medium">{survey.title}</TableCell>
                        <TableCell>
                          <StatusBadge status={survey.status} label={surveyStatusLabels[survey.status]} />
                        </TableCell>
                        <TableCell>{formatCount(survey.responseCount)}</TableCell>
                        <TableCell>{formatUtcCalendarOrDash(survey.expiresAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-field">
            <h3 className="text-base font-semibold leading-section">مقایسه طرح‌های امکان‌سنجی</h3>
            {report.studies.length === 0 ? (
              <EmptyBlock>هنوز طرح امکان‌سنجی ثبت نشده است.</EmptyBlock>
            ) : (
              <div className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>طرح</TableHead>
                      <TableHead>نقطه سربه‌سر</TableHead>
                      <TableHead>سود ماهانه</TableHead>
                      <TableHead>دوره بازگشت</TableHead>
                      <TableHead>وضعیت</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.studies.map((study) => (
                      <TableRow key={study.id}>
                        <TableCell className="whitespace-normal font-medium">{study.title}</TableCell>
                        <TableCell className="whitespace-normal">
                          {study.breakEvenUnits === null
                            ? "—"
                            : `${formatCount(study.breakEvenUnits)} واحد · ${formatMoney(study.breakEvenRevenue)}`}
                        </TableCell>
                        <TableCell>{formatMoney(study.monthlyNetProfit)}</TableCell>
                        <TableCell>
                          {study.paybackMonths === null ? "—" : `${formatRatio(study.paybackMonths)} ماه`}
                        </TableCell>
                        <TableCell>
                          <FeasibilityBadge status={study.status} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </section>

        <ExecutiveSummarySection />
      </article>
    </ReportSummaryProvider>
  );
}

export default async function ReportsPage() {
  await connection();
  const report = await getExecutiveReport();
  const generatedOn = formatUtcCalendar(formatUtcDate(new Date()));

  if (!report) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-section">
        <Card className="report-card">
          <h1 className="text-2xl font-semibold leading-title">گزارش مدیریتی</h1>
          <p className="mt-2 text-sm leading-body text-muted-foreground">
            محیط کلان هنوز ثبت نشده است. پس از ذخیرهٔ محیط کلان، گزارش جامع مدیریتی اینجا ساخته می‌شود.
          </p>
          <Link
            href="/profile"
            className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-primary/90"
          >
            رفتن به محیط کلان
          </Link>
        </Card>
      </div>
    );
  }

  return <ReportDocument report={report} generatedOn={generatedOn} />;
}
