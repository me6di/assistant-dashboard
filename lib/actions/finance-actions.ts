"use server";

import { generateObject } from "ai";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getGeminiModel } from "@/lib/ai";
import { getCurrentCompany, getCurrentCompanyWithProfiles } from "@/lib/company";
import { db } from "@/lib/db";
import {
  averageDefined,
  buildBreakEvenSeries,
  calculateCampaignFinance,
  calculateFeasibilityMetrics,
  decimalToNumber,
  sumMoney,
  type FeasibilityMetrics,
} from "@/lib/finance";
import {
  campaignActualsSchema,
  feasibilityAdviceSchema,
  feasibilityFormSchema,
  feasibilityStatusLabels,
  type FeasibilityAdvice,
  type FinancePageData,
} from "@/lib/finance-schema";
import { recordIdSchema } from "@/lib/ids";
import { logServerError } from "@/lib/server-log";
import {
  hasFilledMicroData,
  parseStoredMicroData,
  summarizeMicroData,
} from "@/lib/micro-framework";
import {
  hasFilledPestelIndicators,
  hasFilledPorterIndicators,
  parseStoredPestelIndicators,
  parseStoredPorterIndicators,
  summarizePestelIndicators,
  summarizePorterIndicators,
} from "@/lib/strategy-frameworks";
import { hasFilledStrategyData, parseStoredStrategyData, summarizeStrategyData } from "@/lib/strategy-module-framework";

export type { FinancePageData };

const emptyKpis: FinancePageData["kpis"] = {
  plannedBudget: 0,
  actualSpend: 0,
  actualRevenue: 0,
  averageRoiPercent: null,
};

class FinanceActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FinanceActionError";
  }
}

function optionalMoney(value: string): string | null {
  return value === "" ? null : value;
}

function optionalCount(value: string): number | null {
  return value === "" ? null : Number(value);
}

function optionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function getFinancePageData(): Promise<FinancePageData> {
  await connection();

  const company = await getCurrentCompany();
  if (!company) {
    return { hasCompany: false, kpis: emptyKpis, campaigns: [], studies: [] };
  }

  const [campaigns, studies] = await Promise.all([
    db.orm.public.Campaign.where({ companyId: company.id })
      .select(
        "id",
        "name",
        "budget",
        "actualSpend",
        "actualRevenue",
        "leadsCount",
        "conversionsCount",
      )
      .orderBy((row) => row.createdAt.desc())
      .all(),
    db.orm.public.FeasibilityStudy.where({ companyId: company.id })
      .select(
        "id",
        "title",
        "description",
        "fixedCosts",
        "variableCostPerUnit",
        "sellingPricePerUnit",
        "expectedMonthlyUnits",
        "initialInvestment",
        "createdAt",
      )
      .orderBy((row) => row.createdAt.desc())
      .all(),
  ]);

  const campaignRows = campaigns.map((row) => {
    const actualSpend = row.actualSpend === null ? null : decimalToNumber(row.actualSpend);
    const actualRevenue = row.actualRevenue === null ? null : decimalToNumber(row.actualRevenue);
    const finance = calculateCampaignFinance({
      actualSpend,
      actualRevenue,
      leadsCount: row.leadsCount,
      conversionsCount: row.conversionsCount,
    });

    return {
      id: row.id,
      name: row.name,
      budget: decimalToNumber(row.budget),
      actualSpend,
      actualRevenue,
      leadsCount: row.leadsCount,
      conversionsCount: row.conversionsCount,
      ...finance,
    };
  });

  const studyRows = studies.map((row) => {
    const input = {
      fixedCosts: decimalToNumber(row.fixedCosts),
      variableCostPerUnit: decimalToNumber(row.variableCostPerUnit),
      sellingPricePerUnit: decimalToNumber(row.sellingPricePerUnit),
      expectedMonthlyUnits: row.expectedMonthlyUnits,
      initialInvestment: decimalToNumber(row.initialInvestment),
    };
    const metrics = calculateFeasibilityMetrics(input);

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      createdAt: row.createdAt.toISOString(),
      ...input,
      ...metrics,
      series: buildBreakEvenSeries(input, metrics),
    };
  });

  return {
    hasCompany: true,
    kpis: {
      plannedBudget: sumMoney(campaignRows.map((row) => row.budget)),
      actualSpend: sumMoney(campaignRows.map((row) => row.actualSpend)),
      actualRevenue: sumMoney(campaignRows.map((row) => row.actualRevenue)),
      averageRoiPercent: averageDefined(campaignRows.map((row) => row.roiPercent)),
    },
    campaigns: campaignRows,
    studies: studyRows,
  };
}

export async function createFeasibilityStudy(
  input: unknown,
): Promise<ActionResult> {
  const parsed = feasibilityFormSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات طرح معتبر نیست.");
  }

  try {
    await db.transaction(async (tx) => {
      const company = await getCurrentCompany(tx);
      if (!company) throw new FinanceActionError("ابتدا محیط کلان را ذخیره کنید.");

      await tx.orm.public.FeasibilityStudy.create({
        companyId: company.id,
        title: parsed.data.title,
        description: optionalText(parsed.data.description),
        fixedCosts: parsed.data.fixedCosts,
        variableCostPerUnit: parsed.data.variableCostPerUnit,
        sellingPricePerUnit: parsed.data.sellingPricePerUnit,
        expectedMonthlyUnits: Number(parsed.data.expectedMonthlyUnits),
        initialInvestment: parsed.data.initialInvestment,
      });
    });
    revalidatePath("/finance");
    return actionOk();
  } catch (error) {
    if (error instanceof FinanceActionError) return actionFail(error.message);
    return actionFail(logServerError(error, "ذخیره طرح امکان‌سنجی انجام نشد."));
  }
}

export async function deleteFeasibilityStudy(studyId: string): Promise<ActionResult> {
  const id = recordIdSchema.safeParse(studyId);
  if (!id.success) {
    return actionFail(id.error.issues[0]?.message ?? "شناسه معتبر نیست.");
  }

  try {
    await db.transaction(async (tx) => {
      const company = await getCurrentCompany(tx);
      if (!company) throw new FinanceActionError("ابتدا محیط کلان را ذخیره کنید.");

      const existing = await tx.orm.public.FeasibilityStudy.where({
        id: id.data,
        companyId: company.id,
      })
        .select("id")
        .first();
      if (!existing) throw new FinanceActionError("طرح امکان‌سنجی پیدا نشد.");

      await tx.orm.public.FeasibilityStudy.where({ id: existing.id }).delete();
    });
    revalidatePath("/finance");
    return actionOk();
  } catch (error) {
    if (error instanceof FinanceActionError) return actionFail(error.message);
    return actionFail(logServerError(error, "حذف طرح امکان‌سنجی انجام نشد."));
  }
}

export async function updateCampaignActuals(input: unknown): Promise<ActionResult> {
  const parsed = campaignActualsSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "عملکرد کمپین معتبر نیست.");
  }

  try {
    await db.transaction(async (tx) => {
      const company = await getCurrentCompany(tx);
      if (!company) throw new FinanceActionError("ابتدا محیط کلان را ذخیره کنید.");

      const existing = await tx.orm.public.Campaign.where({
        id: parsed.data.campaignId,
        companyId: company.id,
      })
        .select("id")
        .first();
      if (!existing) throw new FinanceActionError("کمپین پیدا نشد.");

      await tx.orm.public.Campaign.where({ id: existing.id }).update({
        actualSpend: optionalMoney(parsed.data.actualSpend),
        actualRevenue: optionalMoney(parsed.data.actualRevenue),
        leadsCount: optionalCount(parsed.data.leadsCount),
        conversionsCount: optionalCount(parsed.data.conversionsCount),
      });
    });
    revalidatePath("/finance");
    return actionOk();
  } catch (error) {
    if (error instanceof FinanceActionError) return actionFail(error.message);
    return actionFail(logServerError(error, "ثبت عملکرد کمپین انجام نشد."));
  }
}

function textOrMissing(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : "ثبت نشده";
}

function anyText(values: Array<string | null | undefined>): boolean {
  return values.some((value) => (value?.trim() ?? "").length > 0);
}

function numberText(value: number | null): string {
  return value === null ? "نامشخص" : String(value);
}

const adviceSystemPrompt = `شما مشاور امکان‌سنجی کسب‌وکار هستید.
ورودی شامل اعداد مالی یک طرح و، در صورت وجود، تحلیل استراتژیک شرکت است: محیط کلان (PESTEL) همراه با کشور، صنعت و منبع شاخص‌ها، رقابت صنعت (پورتر) و محیط خرد.

قواعد خروجی:
- همهٔ متن‌ها فارسی، مشخص و قابل اقدام باشند.
- overallVerdict جمع‌بندی اجرایی است و باید دلیل شدنی، پرریسک یا نشدنی بودن را به اعداد طرح وصل کند.
- اگر هر سه بخش تحلیل «ثبت نشده» است، strategicAlignment را فقط بر پایهٔ اعداد مالی بنویسید و تکمیل محیط کلان شرکت را پیشنهاد دهید.
- اگر فقط بعضی بخش‌ها پر است، هم‌خوانی را با همان بخش‌ها بسنجید و برای بخش خالی تکمیل محیط کلان را پیشنهاد دهید.
- اگر چکیده استراتژی آمده است، توصیه مالی را با USP، سه‌گانه رقابتی و نتیجه SPACE/IE/GSM هم‌راستا کنید.
- keyFinancialRisks بین ۳ تا ۵ ریسک مالی و بازار باشد.
- optimizationLevers بین ۳ تا ۵ اهرم برای بهبود نقطه سربه‌سر، قیمت‌گذاری یا کاهش ریسک باشد.
- فقط فیلدهای خواسته‌شده را برگردانید.`;

function advicePrompt(
  company: NonNullable<Awaited<ReturnType<typeof getCurrentCompanyWithProfiles>>>,
  study: {
    title: string;
    description: string | null;
    fixedCosts: number;
    variableCostPerUnit: number;
    sellingPricePerUnit: number;
    expectedMonthlyUnits: number;
    initialInvestment: number;
  },
  metrics: FeasibilityMetrics,
): string {
  const macro = company.macroProfile;
  const meso = company.mesoProfile;
  const micro = company.microProfile;
  const pestelIndicators = parseStoredPestelIndicators(macro?.indicators);
  const porterIndicators = parseStoredPorterIndicators(meso?.indicators);
  const microData = parseStoredMicroData(micro?.structuredData);
  const strategyData = parseStoredStrategyData(company.strategyProfile?.structuredData);
  const macroFilled =
    macro !== null &&
    (hasFilledPestelIndicators(pestelIndicators) ||
      anyText([
        macro.political,
        macro.economic,
        macro.social,
        macro.technological,
        macro.environmental,
        macro.legal,
      ]));
  const mesoFilled = meso !== null;
  const microFilled =
    micro !== null &&
    (hasFilledMicroData(microData) ||
      anyText([
        micro.product,
        micro.price,
        micro.place,
        micro.promotion,
        micro.people,
        micro.process,
        micro.physicalEvidence,
      ]));
  const profileState = [
    macroFilled ? "کلان پر شده" : "کلان خالی",
    mesoFilled ? "رقابت پر شده" : "رقابت خالی",
    microFilled ? "خرد پر شده" : "خرد خالی",
  ].join("، ");

  return [
    `شرکت: ${company.name}`,
    `صنعت: ${company.industry}`,
    `کشور مورد نظر: ${pestelIndicators?.macroContext?.country ?? "ایران"}`,
    `نوع صنعت تحلیل کلان: ${pestelIndicators?.macroContext?.industry ?? company.industry}`,
    `وضعیت تحلیل استراتژیک: ${profileState}`,
    `عنوان طرح: ${study.title}`,
    `توضیح: ${textOrMissing(study.description)}`,
    `هزینه ثابت ماهانه: ${study.fixedCosts}`,
    `هزینه متغیر هر واحد: ${study.variableCostPerUnit}`,
    `قیمت فروش هر واحد: ${study.sellingPricePerUnit}`,
    `پیش‌بینی فروش ماهانه: ${study.expectedMonthlyUnits}`,
    `سرمایه‌گذاری اولیه: ${study.initialInvestment}`,
    `حاشیه هر واحد: ${metrics.contributionMargin}`,
    `نقطه سربه‌سر تعدادی: ${numberText(metrics.breakEvenUnits)}`,
    `نقطه سربه‌سر مبلغی: ${numberText(metrics.breakEvenRevenue)}`,
    `سود یا زیان ماهانه: ${metrics.monthlyNetProfit}`,
    `حاشیه ایمنی درصد: ${numberText(metrics.marginOfSafetyPercent)}`,
    `دوره بازگشت سرمایه به ماه: ${numberText(metrics.paybackMonths)}`,
    `نرخ بازگشت سرمایه سالانه درصد: ${numberText(metrics.annualRoiPercent)}`,
    `وضعیت امکان‌سنجی: ${feasibilityStatusLabels[metrics.status]}`,
    "محیط کلان (PESTEL):",
    hasFilledPestelIndicators(pestelIndicators)
      ? summarizePestelIndicators(pestelIndicators, {
          political: macro?.political,
          economic: macro?.economic,
          social: macro?.social,
          technological: macro?.technological,
          environmental: macro?.environmental,
          legal: macro?.legal,
        })
      : [
          `سیاسی: ${textOrMissing(macro?.political)}`,
          `اقتصادی: ${textOrMissing(macro?.economic)}`,
          `اجتماعی: ${textOrMissing(macro?.social)}`,
          `فناوری: ${textOrMissing(macro?.technological)}`,
          `زیست‌محیطی: ${textOrMissing(macro?.environmental)}`,
          `قانونی: ${textOrMissing(macro?.legal)}`,
        ].join("\n"),
    "رقابت صنعت (پورتر):",
    meso
      ? hasFilledPorterIndicators(porterIndicators)
        ? summarizePorterIndicators(porterIndicators, {
            rivalry: meso.rivalry,
            newEntrantsThreat: meso.newEntrantsThreat,
            substitutesThreat: meso.substitutesThreat,
            buyerPower: meso.buyerPower,
            supplierPower: meso.supplierPower,
          })
        : `رقابت ${meso.rivalry}، تهدید تازه‌وارد ${meso.newEntrantsThreat}، تهدید جایگزین ${meso.substitutesThreat}، قدرت خریدار ${meso.buyerPower}، قدرت تأمین‌کننده ${meso.supplierPower} (مقیاس ۱ تا ۵)`
      : "ثبت نشده",
    "محیط خرد:",
    hasFilledMicroData(microData)
      ? summarizeMicroData(microData, micro)
      : [
          `محصول: ${textOrMissing(micro?.product)}`,
          `قیمت: ${textOrMissing(micro?.price)}`,
          `مکان: ${textOrMissing(micro?.place)}`,
          `ترویج: ${textOrMissing(micro?.promotion)}`,
          `افراد: ${textOrMissing(micro?.people)}`,
          `فرآیند: ${textOrMissing(micro?.process)}`,
          `شواهد فیزیکی: ${textOrMissing(micro?.physicalEvidence)}`,
        ].join("\n"),
    "استراتژی و جایگاه‌یابی:",
    hasFilledStrategyData(strategyData) ? summarizeStrategyData(strategyData) : "ثبت نشده",
  ].join("\n");
}

export async function adviseFeasibilityStudy(
  studyId: string,
): Promise<ActionResult<{ advice: FeasibilityAdvice }>> {
  const id = recordIdSchema.safeParse(studyId);
  if (!id.success) {
    return actionFail(id.error.issues[0]?.message ?? "شناسه معتبر نیست.");
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return actionFail(
      logServerError(
        new Error("GOOGLE_GENERATIVE_AI_API_KEY is unset"),
        "کلید GOOGLE_GENERATIVE_AI_API_KEY در محیط سرور تنظیم نشده است.",
      ),
    );
  }

  try {
    const company = await getCurrentCompany();
    if (!company) return actionFail("ابتدا محیط کلان را ذخیره کنید.");

    const study = await db.orm.public.FeasibilityStudy.where({
      id: id.data,
      companyId: company.id,
    })
      .select(
        "title",
        "description",
        "fixedCosts",
        "variableCostPerUnit",
        "sellingPricePerUnit",
        "expectedMonthlyUnits",
        "initialInvestment",
      )
      .first();
    if (!study) return actionFail("طرح امکان‌سنجی پیدا نشد.");

    const profiles = await getCurrentCompanyWithProfiles();
    if (!profiles) return actionFail("ابتدا محیط کلان را ذخیره کنید.");

    const input = {
      title: study.title,
      description: study.description,
      fixedCosts: decimalToNumber(study.fixedCosts),
      variableCostPerUnit: decimalToNumber(study.variableCostPerUnit),
      sellingPricePerUnit: decimalToNumber(study.sellingPricePerUnit),
      expectedMonthlyUnits: study.expectedMonthlyUnits,
      initialInvestment: decimalToNumber(study.initialInvestment),
    };
    const metrics = calculateFeasibilityMetrics(input);
    const result = await generateObject({
      model: getGeminiModel(),
      schema: feasibilityAdviceSchema,
      schemaName: "FeasibilityAdvice",
      schemaDescription: "ارزیابی استراتژیک و مالی یک طرح امکان‌سنجی به فارسی",
      system: adviceSystemPrompt,
      prompt: advicePrompt(profiles, input, metrics),
    });
    return actionOk({ advice: result.object });
  } catch (error) {
    return actionFail(logServerError(error, "تحلیل هوشمند طرح انجام نشد."));
  }
}
