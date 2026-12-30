import { z } from "zod";

import type { BreakEvenPoint, FeasibilityStatus } from "@/lib/finance";
import { recordIdSchema } from "@/lib/ids";

export const feasibilityStatusLabels: Record<FeasibilityStatus, string> = {
  FEASIBLE: "شدنی",
  RISKY: "پرریسک",
  NOT_FEASIBLE: "نشدنی",
};

const moneyMessage = "مبلغ را به صورت عدد، حداکثر با دو رقم اعشار، وارد کنید.";

function requiredMoney(message: string) {
  return z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, message)
    .refine((value) => value.split(".")[0].length <= 12, "مبلغ از سقف مجاز بیشتر است.");
}

function optionalMoney(message: string) {
  return z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value), message)
    .refine((value) => value === "" || value.split(".")[0].length <= 12, "مبلغ از سقف مجاز بیشتر است.");
}

function requiredCount(message: string) {
  return z
    .string()
    .trim()
    .regex(/^\d+$/, message)
    .refine((value) => Number(value) <= 1_000_000_000, "تعداد از سقف مجاز بیشتر است.");
}

function optionalCount(message: string) {
  return z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d+$/.test(value), message)
    .refine((value) => value === "" || Number(value) <= 1_000_000_000, "تعداد از سقف مجاز بیشتر است.");
}

export const feasibilityFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "عنوان طرح را وارد کنید.")
    .max(120, "عنوان طرح نباید بیشتر از ۱۲۰ نویسه باشد."),
  description: z.string().trim().max(2000, "توضیح نباید بیشتر از ۲۰۰۰ نویسه باشد."),
  fixedCosts: requiredMoney(moneyMessage),
  variableCostPerUnit: requiredMoney(moneyMessage),
  sellingPricePerUnit: requiredMoney(moneyMessage),
  expectedMonthlyUnits: requiredCount("پیش‌بینی فروش ماهانه را به صورت عدد صحیح وارد کنید."),
  initialInvestment: requiredMoney(moneyMessage),
});

export type FeasibilityFormInput = z.infer<typeof feasibilityFormSchema>;

export const campaignActualsSchema = z
  .object({
    campaignId: recordIdSchema,
    actualSpend: optionalMoney(moneyMessage),
    actualRevenue: optionalMoney(moneyMessage),
    leadsCount: optionalCount("تعداد لید را به صورت عدد صحیح وارد کنید."),
    conversionsCount: optionalCount("تعداد تبدیل را به صورت عدد صحیح وارد کنید."),
  })
  .refine(
    (value) =>
      value.leadsCount === "" ||
      value.conversionsCount === "" ||
      Number(value.conversionsCount) <= Number(value.leadsCount),
    {
      message: "تعداد تبدیل نباید از تعداد لید بیشتر باشد.",
      path: ["conversionsCount"],
    },
  );

export type CampaignActualsInput = z.infer<typeof campaignActualsSchema>;

export type CampaignFinanceRow = {
  id: string;
  name: string;
  budget: number;
  actualSpend: number | null;
  actualRevenue: number | null;
  leadsCount: number | null;
  conversionsCount: number | null;
  roiPercent: number | null;
  roas: number | null;
  cpl: number | null;
  cac: number | null;
};

export type FeasibilityStudyView = {
  id: string;
  title: string;
  description: string | null;
  fixedCosts: number;
  variableCostPerUnit: number;
  sellingPricePerUnit: number;
  expectedMonthlyUnits: number;
  initialInvestment: number;
  createdAt: string;
  contributionMargin: number;
  breakEvenUnits: number | null;
  breakEvenRevenue: number | null;
  monthlyNetProfit: number;
  marginOfSafetyPercent: number | null;
  paybackMonths: number | null;
  annualRoiPercent: number | null;
  status: FeasibilityStatus;
  series: BreakEvenPoint[] | null;
};

export type FinanceKpis = {
  plannedBudget: number;
  actualSpend: number;
  actualRevenue: number;
  averageRoiPercent: number | null;
};

export type FinancePageData = {
  hasCompany: boolean;
  kpis: FinanceKpis;
  campaigns: CampaignFinanceRow[];
  studies: FeasibilityStudyView[];
};

export const feasibilityAdviceSchema = z.object({
  overallVerdict: z
    .string()
    .describe("جمع‌بندی اجرایی فارسی و دلیل شدنی، پرریسک یا نشدنی بودن طرح"),
  strategicAlignment: z
    .string()
    .describe("هم‌خوانی طرح با شرایط کلان، رقابت صنعت و آمیخته بازاریابی، یا پیشنهاد تکمیل محیط کلان"),
  keyFinancialRisks: z
    .array(z.string())
    .min(3)
    .max(5)
    .describe("۳ تا ۵ ریسک کلیدی مالی و بازار به فارسی"),
  optimizationLevers: z
    .array(z.string())
    .min(3)
    .max(5)
    .describe("۳ تا ۵ اهرم برای بهبود نقطه سربه‌سر، قیمت‌گذاری یا کاهش ریسک به فارسی"),
});

export type FeasibilityAdvice = z.infer<typeof feasibilityAdviceSchema>;
