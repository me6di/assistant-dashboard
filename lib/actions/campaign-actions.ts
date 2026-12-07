"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { campaignFormSchema, campaignStatusSchema, type CampaignFormInput, type SavedCampaign } from "@/lib/campaign-schema";
import { getCurrentCompany } from "@/lib/company";
import { formatUtcDate, parseUtcDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/server-log";

export type { SavedCampaign };

export type CreateCampaignResult = ActionResult;

export async function getCampaigns(): Promise<SavedCampaign[]> {
  await connection();

  const rows = await db.orm.public.Campaign.select(
    "id",
    "name",
    "targetAudience",
    "budget",
    "startDate",
    "endDate",
    "status",
    "promotionalTools",
    "createdAt",
  )
    .orderBy((row) => row.createdAt.desc())
    .all();

  return rows.map((row) => {
    const status = campaignStatusSchema.safeParse(row.status);
    if (!status.success) {
      throw new Error("وضعیت کمپین ذخیره‌شده شناخته‌شده نیست.");
    }

    return {
      id: row.id,
      name: row.name,
      targetAudience: row.targetAudience,
      budget: row.budget,
      startDate: formatUtcDate(row.startDate),
      endDate: formatUtcDate(row.endDate),
      status: status.data,
      promotionalTools: [...row.promotionalTools],
      createdAt: row.createdAt.toISOString(),
    };
  });
}

export async function createCampaign(input: CampaignFormInput): Promise<CreateCampaignResult> {
  const parsed = campaignFormSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات کمپین معتبر نیست.");
  }

  const startDate = parseUtcDate(parsed.data.startDate);
  const endDate = parseUtcDate(parsed.data.endDate);
  if (!startDate || !endDate) {
    return actionFail("تاریخ کمپین معتبر نیست.");
  }

  try {
    const company = await getCurrentCompany();
    if (!company) {
      return actionFail("ابتدا پروفایل شرکت را ذخیره کنید.");
    }

    await db.orm.public.Campaign.create({
      companyId: company.id,
      name: parsed.data.name,
      targetAudience: parsed.data.targetAudience,
      budget: parsed.data.budget,
      startDate,
      endDate,
      status: parsed.data.status,
      promotionalTools: parsed.data.promotionalTools,
    });
    revalidatePath("/campaigns");
    return actionOk();
  } catch (error) {
    return actionFail(logServerError(error, "ذخیره کمپین در پایگاه داده انجام نشد."));
  }
}
