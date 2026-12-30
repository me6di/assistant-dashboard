import { z } from "zod";

import type { CampaignStatus } from "@/lib/campaign-schema";
import type { FeasibilityStatus } from "@/lib/finance";
import type { StoredMicroData } from "@/lib/micro-framework";
import type { StoredStrategyData } from "@/lib/strategy-module-framework";
import type {
  StoredPestelIndicators,
  StoredPorterIndicators,
} from "@/lib/strategy-frameworks";
import type { SurveyStatus } from "@/lib/survey-schema";

export const executiveAreas = ["بازاریابی", "مالی", "تحقیقات بازار", "استراتژی"] as const;

export type ExecutiveArea = (typeof executiveAreas)[number];

export const executiveReportSummarySchema = z.object({
  boardSummary: z
    .string()
    .describe("جمع‌بندی فارسی در سه تا چهار جمله، در سطح مدیرعامل و هیئت‌مدیره"),
  topStrengths: z
    .array(z.string())
    .min(3)
    .max(3)
    .describe("دقیقاً سه نقطه قوت کلیدی مبتنی بر داده‌های فعلی، به فارسی"),
  criticalGaps: z
    .array(z.string())
    .min(3)
    .max(3)
    .describe("دقیقاً سه شکاف یا ریسک بحرانی، شامل داده ناقص یا ضعف مالی و بازاریابی، به فارسی"),
  next90DaysPlan: z
    .array(
      z.object({
        area: z.enum(executiveAreas).describe("حوزه اقدام: بازاریابی، مالی، تحقیقات بازار یا استراتژی"),
        action: z.string().describe("اقدام اولویت‌دار برای ۹۰ روز آینده، به فارسی"),
      }),
    )
    .min(3)
    .max(5)
    .describe("سه تا پنج اقدام اولویت‌دار برای ۹۰ روز آینده"),
});

export type ExecutiveReportSummary = z.infer<typeof executiveReportSummarySchema>;

export type ReportPestel = {
  political: string;
  economic: string;
  social: string;
  technological: string;
  environmental: string;
  legal: string;
  indicators: StoredPestelIndicators | null;
};

export type ReportPorter = {
  rivalry: number;
  newEntrantsThreat: number;
  substitutesThreat: number;
  buyerPower: number;
  supplierPower: number;
  indicators: StoredPorterIndicators | null;
};

export type ReportMix = {
  product: string;
  price: string;
  place: string;
  promotion: string;
  people: string;
  process: string;
  physicalEvidence: string;
  structuredData: StoredMicroData | null;
};

export type ReportGoal = {
  id: string;
  smartGoal: string;
  metric: string;
  targetValue: number;
  deadline: string;
  active: boolean;
};

export type ReportCampaign = {
  id: string;
  name: string;
  status: CampaignStatus;
  budget: number;
  actualSpend: number | null;
  actualRevenue: number | null;
  roiPercent: number | null;
};

export type ReportSurvey = {
  id: string;
  title: string;
  status: SurveyStatus;
  responseCount: number;
  expiresAt: string | null;
};

export type ReportStudy = {
  id: string;
  title: string;
  breakEvenUnits: number | null;
  breakEvenRevenue: number | null;
  monthlyNetProfit: number;
  paybackMonths: number | null;
  status: FeasibilityStatus;
};

export type ReportKpis = {
  goalCount: number;
  plannedBudget: number;
  totalRoiPercent: number | null;
  responseCount: number;
  feasibleStudies: number;
  studyCount: number;
};

export type ExecutiveReport = {
  name: string;
  industry: string;
  pestel: ReportPestel | null;
  porter: ReportPorter | null;
  mix: ReportMix | null;
  strategy: StoredStrategyData | null;
  goals: ReportGoal[];
  campaigns: ReportCampaign[];
  surveys: ReportSurvey[];
  studies: ReportStudy[];
  kpis: ReportKpis;
};
