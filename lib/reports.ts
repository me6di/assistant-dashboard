import { connection } from "next/server";

import { campaignStatusSchema } from "@/lib/campaign-schema";
import { db } from "@/lib/db";
import { formatUtcDate, formatUtcDateOrNull, isUtcCalendarBeforeToday } from "@/lib/dates";
import {
  calculateCampaignFinance,
  calculateFeasibilityMetrics,
  decimalToNumber,
  sumMoney,
} from "@/lib/finance";
import type { ExecutiveReport } from "@/lib/report-schema";
import { parseStoredMicroData } from "@/lib/micro-framework";
import { parseStoredStrategyData } from "@/lib/strategy-module-framework";
import {
  parseStoredPestelIndicators,
  parseStoredPorterIndicators,
} from "@/lib/strategy-frameworks";
import { surveyStatusSchema } from "@/lib/survey-schema";

function text(value: string | null): string {
  return value ?? "";
}

function moneyOrNull(value: string | null): number | null {
  if (value === null) return null;
  return decimalToNumber(value);
}

export async function getExecutiveReport(): Promise<ExecutiveReport | null> {
  await connection();

  const company = await db.orm.public.Company.select("name", "industry")
    .include("macroProfile", (profile) =>
      profile.select(
        "political",
        "economic",
        "social",
        "technological",
        "environmental",
        "legal",
        "indicators",
      ),
    )
    .include("mesoProfile", (profile) =>
      profile.select(
        "rivalry",
        "newEntrantsThreat",
        "substitutesThreat",
        "buyerPower",
        "supplierPower",
        "indicators",
      ),
    )
    .include("microProfile", (profile) =>
      profile.select(
        "product",
        "price",
        "place",
        "promotion",
        "people",
        "process",
        "physicalEvidence",
        "structuredData",
      ),
    )
    .include("strategyProfile", (profile) => profile.select("structuredData"))
    .include("goals", (goals) =>
      goals.select("id", "smartGoal", "metric", "targetValue", "deadline"),
    )
    .include("campaigns", (campaigns) =>
      campaigns.select(
        "id",
        "name",
        "status",
        "budget",
        "actualSpend",
        "actualRevenue",
        "createdAt",
      ),
    )
    .include("surveys", (surveys) =>
      surveys
        .select("id", "title", "status", "expiresAt", "createdAt")
        .include("responses", (responses) => responses.count()),
    )
    .include("feasibilityStudies", (studies) =>
      studies.select(
        "id",
        "title",
        "fixedCosts",
        "variableCostPerUnit",
        "sellingPricePerUnit",
        "expectedMonthlyUnits",
        "initialInvestment",
        "createdAt",
      ),
    )
    .orderBy((row) => row.createdAt.asc())
    .first();

  if (!company) return null;

  const goals = [...company.goals]
    .sort((left, right) => formatUtcDate(left.deadline).localeCompare(formatUtcDate(right.deadline)))
    .map((row) => ({
      id: row.id,
      smartGoal: row.smartGoal,
      metric: row.metric,
      targetValue: decimalToNumber(row.targetValue),
      deadline: formatUtcDate(row.deadline),
      active: !isUtcCalendarBeforeToday(row.deadline),
    }));

  const campaigns = [...company.campaigns]
    .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
    .map((row) => {
      const status = campaignStatusSchema.safeParse(row.status);
      if (!status.success) {
        throw new Error("وضعیت کمپین ذخیره‌شده شناخته‌شده نیست.");
      }
      const actualSpend = moneyOrNull(row.actualSpend);
      const actualRevenue = moneyOrNull(row.actualRevenue);
      const finance = calculateCampaignFinance({
        actualSpend,
        actualRevenue,
        leadsCount: null,
        conversionsCount: null,
      });
      return {
        id: row.id,
        name: row.name,
        status: status.data,
        budget: decimalToNumber(row.budget),
        actualSpend,
        actualRevenue,
        roiPercent: finance.roiPercent,
      };
    });

  const surveys = [...company.surveys]
    .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
    .map((row) => {
      const status = surveyStatusSchema.safeParse(row.status);
      if (!status.success) {
        throw new Error("وضعیت نظرسنجی ذخیره‌شده شناخته‌شده نیست.");
      }
      return {
        id: row.id,
        title: row.title,
        status: status.data,
        responseCount: row.responses,
        expiresAt: formatUtcDateOrNull(row.expiresAt),
      };
    });

  const studies = [...company.feasibilityStudies]
    .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
    .map((row) => {
      const metrics = calculateFeasibilityMetrics({
        fixedCosts: decimalToNumber(row.fixedCosts),
        variableCostPerUnit: decimalToNumber(row.variableCostPerUnit),
        sellingPricePerUnit: decimalToNumber(row.sellingPricePerUnit),
        expectedMonthlyUnits: row.expectedMonthlyUnits,
        initialInvestment: decimalToNumber(row.initialInvestment),
      });
      return {
        id: row.id,
        title: row.title,
        breakEvenUnits: metrics.breakEvenUnits,
        breakEvenRevenue: metrics.breakEvenRevenue,
        monthlyNetProfit: metrics.monthlyNetProfit,
        paybackMonths: metrics.paybackMonths,
        status: metrics.status,
      };
    });

  const paired = campaigns.filter(
    (campaign) => campaign.actualSpend !== null && campaign.actualRevenue !== null,
  );
  const totalFinance = calculateCampaignFinance({
    actualSpend: paired.length === 0 ? null : sumMoney(paired.map((campaign) => campaign.actualSpend)),
    actualRevenue: paired.length === 0 ? null : sumMoney(paired.map((campaign) => campaign.actualRevenue)),
    leadsCount: null,
    conversionsCount: null,
  });

  const macro = company.macroProfile;
  const meso = company.mesoProfile;
  const micro = company.microProfile;

  return {
    name: company.name,
    industry: company.industry,
    pestel: macro
      ? {
          political: text(macro.political),
          economic: text(macro.economic),
          social: text(macro.social),
          technological: text(macro.technological),
          environmental: text(macro.environmental),
          legal: text(macro.legal),
          indicators: parseStoredPestelIndicators(macro.indicators),
        }
      : null,
    porter: meso
      ? {
          rivalry: meso.rivalry,
          newEntrantsThreat: meso.newEntrantsThreat,
          substitutesThreat: meso.substitutesThreat,
          buyerPower: meso.buyerPower,
          supplierPower: meso.supplierPower,
          indicators: parseStoredPorterIndicators(meso.indicators),
        }
      : null,
    mix: micro
      ? {
          product: text(micro.product),
          price: text(micro.price),
          place: text(micro.place),
          promotion: text(micro.promotion),
          people: text(micro.people),
          process: text(micro.process),
          physicalEvidence: text(micro.physicalEvidence),
          structuredData: parseStoredMicroData(micro.structuredData),
        }
      : null,
    strategy: parseStoredStrategyData(company.strategyProfile?.structuredData),
    goals,
    campaigns,
    surveys,
    studies,
    kpis: {
      goalCount: goals.length,
      plannedBudget: sumMoney(campaigns.map((campaign) => campaign.budget)),
      totalRoiPercent: totalFinance.roiPercent,
      responseCount: surveys.reduce((sum, survey) => sum + survey.responseCount, 0),
      feasibleStudies: studies.filter((study) => study.status === "FEASIBLE").length,
      studyCount: studies.length,
    },
  };
}
