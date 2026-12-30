"use server";

import { generateObject } from "ai";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getGeminiModel } from "@/lib/ai";
import { campaignStatusLabels } from "@/lib/campaign-schema";
import { feasibilityStatusLabels } from "@/lib/finance-schema";
import {
  executiveReportSummarySchema,
  type ExecutiveReport,
  type ExecutiveReportSummary,
} from "@/lib/report-schema";
import { getExecutiveReport } from "@/lib/reports";
import { logServerError } from "@/lib/server-log";
import { hasFilledMicroData, summarizeMicroData } from "@/lib/micro-framework";
import { hasFilledStrategyData, summarizeStrategyData } from "@/lib/strategy-module-framework";
import {
  hasFilledPestelIndicators,
  hasFilledPorterIndicators,
  summarizePestelIndicators,
  summarizePorterIndicators,
} from "@/lib/strategy-frameworks";
import { surveyStatusLabels } from "@/lib/survey-schema";

const systemPrompt = `شما دبیر هیئت‌مدیره هستید و برای مدیرعامل جمع‌بندی می‌نویسید.
فقط بر اساس داده‌های داده‌شده حرف بزنید. عدد، واقعیت یا روندی که در ورودی نیست نسازید.
اگر بخشی خالی، ناقص یا بدون عملکرد واقعی است، آن را در شکاف‌های بحرانی بیاورید.
همهٔ متن‌ها فارسی، مشخص و در سطح هیئت‌مدیره باشند.
boardSummary سه تا چهار جمله باشد.
topStrengths دقیقاً سه نقطه قوت کلیدی مبتنی بر دادهٔ فعلی باشد.
criticalGaps دقیقاً سه شکاف یا ریسک بحرانی باشد و دادهٔ ناقص یا ضعف مالی و بازاریابی را پوشش دهد.
next90DaysPlan بین سه تا پنج اقدام اولویت‌دار برای ۹۰ روز آینده باشد.
حوزهٔ هر اقدام فقط یکی از این‌هاست: بازاریابی، مالی، تحقیقات بازار، استراتژی.
فقط فیلدهای خواسته‌شده را برگردانید.`;

function filled(value: string): boolean {
  return value.trim().length > 0;
}

function line(label: string, value: string): string {
  return `${label}: ${filled(value) ? value.trim() : "ثبت نشده"}`;
}

function numberText(value: number | null): string {
  return value === null ? "نامشخص" : String(value);
}

function summaryPrompt(report: ExecutiveReport): string {
  const activeGoals = report.goals.filter((goal) => goal.active);
  const pestelFilled =
    report.pestel !== null &&
    (hasFilledPestelIndicators(report.pestel.indicators) ||
      [
        report.pestel.political,
        report.pestel.economic,
        report.pestel.social,
        report.pestel.technological,
        report.pestel.environmental,
        report.pestel.legal,
      ].some(filled));
  const mixFilled =
    report.mix !== null &&
    (hasFilledMicroData(report.mix.structuredData) ||
      [
        report.mix.product,
        report.mix.price,
        report.mix.place,
        report.mix.promotion,
        report.mix.people,
        report.mix.process,
        report.mix.physicalEvidence,
      ].some(filled));

  return [
    `شرکت: ${report.name}`,
    `صنعت: ${report.industry}`,
    `کشور مورد نظر: ${report.pestel?.indicators?.macroContext?.country ?? "ایران"}`,
    `نوع صنعت تحلیل کلان: ${report.pestel?.indicators?.macroContext?.industry ?? report.industry}`,
    `تعداد کل اهداف: ${report.kpis.goalCount}`,
    `اهداف فعال (مهلت امروز یا آینده): ${activeGoals.length}`,
    `بودجه کل کمپین‌ها: ${report.kpis.plannedBudget}`,
    `ROI کل کمپین‌هایی که هزینه و درآمد واقعی دارند: ${numberText(report.kpis.totalRoiPercent)}`,
    `مجموع پاسخ نظرسنجی: ${report.kpis.responseCount}`,
    `طرح‌های شدنی: ${report.kpis.feasibleStudies} از ${report.kpis.studyCount}`,
    pestelFilled ? "محیط کلان (PESTEL) پر شده است." : "محیط کلان (PESTEL) ناقص یا ثبت نشده است.",
    report.pestel
      ? hasFilledPestelIndicators(report.pestel.indicators)
        ? summarizePestelIndicators(report.pestel.indicators, {
            political: report.pestel.political,
            economic: report.pestel.economic,
            social: report.pestel.social,
            technological: report.pestel.technological,
            environmental: report.pestel.environmental,
            legal: report.pestel.legal,
          })
        : [
            line("سیاسی", report.pestel.political),
            line("اقتصادی", report.pestel.economic),
            line("اجتماعی", report.pestel.social),
            line("فناوری", report.pestel.technological),
            line("زیست‌محیطی", report.pestel.environmental),
            line("قانونی", report.pestel.legal),
          ].join("\n")
      : "PESTEL: ثبت نشده",
    report.porter
      ? hasFilledPorterIndicators(report.porter.indicators)
        ? summarizePorterIndicators(report.porter.indicators, {
            rivalry: report.porter.rivalry,
            newEntrantsThreat: report.porter.newEntrantsThreat,
            substitutesThreat: report.porter.substitutesThreat,
            buyerPower: report.porter.buyerPower,
            supplierPower: report.porter.supplierPower,
          })
        : `پورتر (مقیاس ۱ تا ۵): رقابت ${report.porter.rivalry}، تهدید تازه‌وارد ${report.porter.newEntrantsThreat}، تهدید جایگزین ${report.porter.substitutesThreat}، قدرت خریدار ${report.porter.buyerPower}، قدرت تأمین‌کننده ${report.porter.supplierPower}`
      : "پنج نیروی پورتر: ثبت نشده",
    mixFilled ? "محیط خرد پر شده است." : "محیط خرد ناقص یا ثبت نشده است.",
    report.mix
      ? hasFilledMicroData(report.mix.structuredData)
        ? summarizeMicroData(report.mix.structuredData, report.mix)
        : [
            line("محصول", report.mix.product),
            line("قیمت", report.mix.price),
            line("مکان", report.mix.place),
            line("ترویج", report.mix.promotion),
            line("افراد", report.mix.people),
            line("فرآیند", report.mix.process),
            line("شواهد فیزیکی", report.mix.physicalEvidence),
          ].join("\n")
      : "محیط خرد: ثبت نشده",
    hasFilledStrategyData(report.strategy)
      ? summarizeStrategyData(report.strategy)
      : "استراتژی ساخت‌یافته: ثبت نشده",
    activeGoals.length === 0
      ? "هدف فعال: هیچ"
      : [
          "اهداف فعال:",
          ...activeGoals.map(
            (goal) =>
              `- ${goal.smartGoal} | شاخص: ${goal.metric} | مقدار: ${goal.targetValue} | مهلت: ${goal.deadline}`,
          ),
        ].join("\n"),
    report.campaigns.length === 0
      ? "کمپین: هیچ"
      : [
          "کمپین‌ها:",
          ...report.campaigns.map(
            (campaign) =>
              `- ${campaign.name} | وضعیت: ${campaignStatusLabels[campaign.status]} | بودجه: ${campaign.budget} | هزینه واقعی: ${numberText(campaign.actualSpend)} | درآمد واقعی: ${numberText(campaign.actualRevenue)} | ROI درصد: ${numberText(campaign.roiPercent)}`,
          ),
        ].join("\n"),
    report.surveys.length === 0
      ? "نظرسنجی: هیچ"
      : [
          "نظرسنجی‌ها (بدون متن پاسخ‌ها):",
          ...report.surveys.map(
            (survey) =>
              `- ${survey.title} | وضعیت: ${surveyStatusLabels[survey.status]} | تعداد پاسخ: ${survey.responseCount} | انقضا: ${survey.expiresAt ?? "ندارد"}`,
          ),
        ].join("\n"),
    report.studies.length === 0
      ? "طرح امکان‌سنجی: هیچ"
      : [
          "طرح‌های امکان‌سنجی:",
          ...report.studies.map(
            (study) =>
              `- ${study.title} | نقطه سربه‌سر تعدادی: ${numberText(study.breakEvenUnits)} | نقطه سربه‌سر مبلغی: ${numberText(study.breakEvenRevenue)} | سود ماهانه: ${study.monthlyNetProfit} | بازگشت سرمایه به ماه: ${numberText(study.paybackMonths)} | وضعیت: ${feasibilityStatusLabels[study.status]}`,
          ),
        ].join("\n"),
  ].join("\n");
}

export async function generateExecutiveReportSummary(): Promise<
  ActionResult<{ summary: ExecutiveReportSummary }>
> {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return actionFail(
      logServerError(
        new Error("GOOGLE_GENERATIVE_AI_API_KEY is unset"),
        "کلید GOOGLE_GENERATIVE_AI_API_KEY در محیط سرور تنظیم نشده است.",
      ),
    );
  }

  try {
    const report = await getExecutiveReport();
    if (!report) return actionFail("ابتدا محیط کلان را ذخیره کنید.");

    const result = await generateObject({
      model: getGeminiModel(),
      schema: executiveReportSummarySchema,
      schemaName: "ExecutiveReportSummary",
      schemaDescription: "جمع‌بندی هیئت‌مدیره از وضعیت یکپارچه کسب‌وکار به فارسی",
      system: systemPrompt,
      prompt: summaryPrompt(report),
    });

    return actionOk({ summary: result.object });
  } catch (error) {
    return actionFail(logServerError(error, "جمع‌بندی هیئت‌مدیره انجام نشد."));
  }
}
