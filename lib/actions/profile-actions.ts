"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getCurrentCompanyWithProfiles, upsertCurrentCompany } from "@/lib/company";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/server-log";
import {
  companyProfileSchema,
  type BusinessProfile,
  type CompanyProfileInput,
  type MarketingMixInput,
  type PestelInput,
  type PorterInput,
} from "@/lib/profile-schema";
import {
  compactPestelIndicators,
  compactPorterIndicators,
  parseStoredPestelIndicators,
  parseStoredPorterIndicators,
  indicatorsToJson,
  porterForceAverage,
  roundForceScore,
} from "@/lib/strategy-frameworks";

export type { BusinessProfile, CompanyProfileInput, MarketingMixInput, PestelInput, PorterInput };

export type SaveProfileResult = ActionResult;

function optionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function text(value: string | null): string {
  return value ?? "";
}

export async function getBusinessProfile(): Promise<BusinessProfile | null> {
  await connection();

  const company = await getCurrentCompanyWithProfiles();

  if (!company) return null;

  const macro = company.macroProfile;
  const meso = company.mesoProfile;
  const micro = company.microProfile;

  return {
    name: company.name,
    industry: company.industry,
    createdAt: company.createdAt.toISOString(),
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
        }
      : null,
  };
}

export async function saveCompanyProfile(input: CompanyProfileInput): Promise<SaveProfileResult> {
  const parsed = companyProfileSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات فرم معتبر نیست.");
  }

  const data = parsed.data;
  const pestelIndicators = compactPestelIndicators(data.pestelIndicators, {
    country: data.country,
    industry: data.industry,
  });
  const porterIndicators = compactPorterIndicators(data.porterIndicators, data.porterSummaries);
  const macro = {
    political: optionalText(data.political),
    economic: optionalText(data.economic),
    social: optionalText(data.social),
    technological: optionalText(data.technological),
    environmental: optionalText(data.environmental),
    legal: optionalText(data.legal),
    indicators: indicatorsToJson(pestelIndicators),
  };
  const micro = {
    product: optionalText(data.product),
    price: optionalText(data.price),
    place: optionalText(data.place),
    promotion: optionalText(data.promotion),
    people: optionalText(data.people),
    process: optionalText(data.process),
    physicalEvidence: optionalText(data.physicalEvidence),
  };

  try {
    await db.transaction(async (tx) => {
      const company = await upsertCurrentCompany(tx, {
        name: data.name,
        industry: data.industry,
      });

      const existingMeso = await tx.orm.public.MesoProfile.where({ companyId: company.id })
        .select(
          "rivalry",
          "newEntrantsThreat",
          "substitutesThreat",
          "buyerPower",
          "supplierPower",
        )
        .first();

      const meso = {
        rivalry: roundForceScore(
          porterForceAverage(porterIndicators, "rivalry"),
          existingMeso?.rivalry ?? 3,
        ),
        newEntrantsThreat: roundForceScore(
          porterForceAverage(porterIndicators, "newEntrantsThreat"),
          existingMeso?.newEntrantsThreat ?? 3,
        ),
        substitutesThreat: roundForceScore(
          porterForceAverage(porterIndicators, "substitutesThreat"),
          existingMeso?.substitutesThreat ?? 3,
        ),
        buyerPower: roundForceScore(
          porterForceAverage(porterIndicators, "buyerPower"),
          existingMeso?.buyerPower ?? 3,
        ),
        supplierPower: roundForceScore(
          porterForceAverage(porterIndicators, "supplierPower"),
          existingMeso?.supplierPower ?? 3,
        ),
        indicators: indicatorsToJson(porterIndicators),
      };

      await tx.orm.public.MacroProfile.select("id").upsert({
        create: { companyId: company.id, ...macro },
        update: macro,
        conflictOn: { companyId: company.id },
      });
      await tx.orm.public.MesoProfile.select("id").upsert({
        create: { companyId: company.id, ...meso },
        update: meso,
        conflictOn: { companyId: company.id },
      });
      await tx.orm.public.MicroProfile.select("id").upsert({
        create: { companyId: company.id, ...micro },
        update: micro,
        conflictOn: { companyId: company.id },
      });
    });
    revalidatePath("/profile");
    revalidatePath("/profile/edit");
    revalidatePath("/reports");
    return actionOk();
  } catch (error) {
    return actionFail(logServerError(error, "ذخیره در پایگاه داده انجام نشد."));
  }
}
