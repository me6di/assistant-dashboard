"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { db } from "@/lib/db";
import {
  campaignFormSchema,
  campaignStatuses,
  type CampaignFormInput,
  type CampaignStatus,
  type SavedCampaign,
} from "@/lib/campaign-schema";

export type { SavedCampaign };

export type CreateCampaignResult = { ok: true } | { ok: false; message: string };

function isoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function isCampaignStatus(value: string): value is CampaignStatus {
  return campaignStatuses.some((status) => status === value);
}

export async function getCampaigns(): Promise<SavedCampaign[]> {
  await connection();

  const rows = await db.orm.public.Campaign.orderBy((row) => row.createdAt.desc()).all();

  return rows.map((row) => {
    if (!isCampaignStatus(row.status)) {
      throw new Error("وضعیت کمپین ذخیره‌شده شناخته‌شده نیست.");
    }

    return {
      id: row.id,
      name: row.name,
      targetAudience: row.targetAudience,
      budget: String(row.budget),
      startDate: isoDate(row.startDate),
      endDate: isoDate(row.endDate),
      status: row.status,
      promotionalTools: [...row.promotionalTools],
      createdAt: row.createdAt.toISOString(),
    };
  });
}

export async function createCampaign(input: CampaignFormInput): Promise<CreateCampaignResult> {
  const parsed = campaignFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "اطلاعات کمپین معتبر نیست." };
  }

  const startDate = new Date(`${parsed.data.startDate}T00:00:00.000Z`);
  const endDate = new Date(`${parsed.data.endDate}T00:00:00.000Z`);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return { ok: false, message: "تاریخ کمپین معتبر نیست." };
  }

  try {
    const company = await db.orm.public.Company.orderBy((row) => row.createdAt.asc()).first();
    if (!company) {
      return { ok: false, message: "ابتدا پروفایل شرکت را ذخیره کنید." };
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
  } catch (error) {
    console.error(error instanceof Error ? error.message : "create campaign failed");
    return { ok: false, message: "ذخیره کمپین در پایگاه داده انجام نشد." };
  }

  revalidatePath("/campaigns");
  return { ok: true };
}
