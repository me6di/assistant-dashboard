"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getCurrentCompany } from "@/lib/company";
import { db } from "@/lib/db";
import {
  averageDefined,
  buildBreakEvenSeries,
  calculateCampaignFinance,
  calculateFeasibilityMetrics,
  decimalToNumber,
  sumMoney,
} from "@/lib/finance";
import {
  campaignActualsSchema,
  feasibilityFormSchema,
  type FinancePageData,
} from "@/lib/finance-schema";
import { recordIdSchema } from "@/lib/ids";
import { logServerError } from "@/lib/server-log";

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
      if (!company) throw new FinanceActionError("ابتدا پروفایل شرکت را ذخیره کنید.");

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
      if (!company) throw new FinanceActionError("ابتدا پروفایل شرکت را ذخیره کنید.");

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
      if (!company) throw new FinanceActionError("ابتدا پروفایل شرکت را ذخیره کنید.");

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
