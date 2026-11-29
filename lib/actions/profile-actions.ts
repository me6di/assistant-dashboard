"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { db } from "@/lib/db";
import {
  companyProfileSchema,
  type BusinessProfile,
  type CompanyProfileInput,
  type MarketingMixInput,
  type PestelInput,
  type PorterInput,
} from "@/lib/profile-schema";

export type { BusinessProfile, CompanyProfileInput, MarketingMixInput, PestelInput, PorterInput };

export type SaveProfileResult = { ok: true } | { ok: false; message: string };

function optionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function text(value: string | null): string {
  return value ?? "";
}

export async function getBusinessProfile(): Promise<BusinessProfile | null> {
  await connection();

  const company = await db.orm.public.Company.include("macroProfile", (profile) => profile)
    .include("mesoProfile", (profile) => profile)
    .include("microProfile", (profile) => profile)
    .orderBy((row) => row.createdAt.asc())
    .first();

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
        }
      : null,
    porter: meso
      ? {
          rivalry: meso.rivalry,
          newEntrantsThreat: meso.newEntrantsThreat,
          substitutesThreat: meso.substitutesThreat,
          buyerPower: meso.buyerPower,
          supplierPower: meso.supplierPower,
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
    return { ok: false, message: parsed.error.issues[0]?.message ?? "اطلاعات فرم معتبر نیست." };
  }

  const data = parsed.data;
  const macro = {
    political: optionalText(data.political),
    economic: optionalText(data.economic),
    social: optionalText(data.social),
    technological: optionalText(data.technological),
    environmental: optionalText(data.environmental),
    legal: optionalText(data.legal),
  };
  const meso = {
    rivalry: data.rivalry,
    newEntrantsThreat: data.newEntrantsThreat,
    substitutesThreat: data.substitutesThreat,
    buyerPower: data.buyerPower,
    supplierPower: data.supplierPower,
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
      const current = await tx.orm.public.Company.orderBy((row) => row.createdAt.asc()).first();
      const company = current
        ? await tx.orm.public.Company.where({ id: current.id }).update({
            name: data.name,
            industry: data.industry,
          })
        : await tx.orm.public.Company.create({
            name: data.name,
            industry: data.industry,
          });

      if (!company) {
        throw new Error("Company row was not saved.");
      }

      const existingMacro = await tx.orm.public.MacroProfile.where({
        companyId: company.id,
      }).first();
      if (existingMacro) {
        await tx.orm.public.MacroProfile.where({ companyId: company.id }).update(macro);
      } else {
        await tx.orm.public.MacroProfile.create({ companyId: company.id, ...macro });
      }

      const existingMeso = await tx.orm.public.MesoProfile.where({
        companyId: company.id,
      }).first();
      if (existingMeso) {
        await tx.orm.public.MesoProfile.where({ companyId: company.id }).update(meso);
      } else {
        await tx.orm.public.MesoProfile.create({ companyId: company.id, ...meso });
      }

      const existingMicro = await tx.orm.public.MicroProfile.where({
        companyId: company.id,
      }).first();
      if (existingMicro) {
        await tx.orm.public.MicroProfile.where({ companyId: company.id }).update(micro);
      } else {
        await tx.orm.public.MicroProfile.create({ companyId: company.id, ...micro });
      }
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : "saveCompanyProfile failed");
    return { ok: false, message: "ذخیره در پایگاه داده انجام نشد." };
  }

  revalidatePath("/profile");
  revalidatePath("/profile/edit");
  return { ok: true };
}
