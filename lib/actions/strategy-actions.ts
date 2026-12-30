"use server";

import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";
import { z } from "zod";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getGeminiModel } from "@/lib/ai";
import { getCurrentCompany, getCurrentCompanyWithProfiles } from "@/lib/company";
import { utcNowIso } from "@/lib/dates";
import { db } from "@/lib/db";
import { hasFilledMicroData, parseStoredMicroData, summarizeMicroData } from "@/lib/micro-framework";
import { fetchPublicUrlText } from "@/lib/safe-url-fetch";
import { logServerError } from "@/lib/server-log";
import {
  hasFilledPestelIndicators,
  hasFilledPorterIndicators,
  parseStoredPestelIndicators,
  parseStoredPorterIndicators,
  summarizePestelIndicators,
  summarizePorterIndicators,
} from "@/lib/strategy-frameworks";
import {
  compactStrategyData,
  compactStrategySourceUrls,
  competitiveRoles,
  coverageApproaches,
  coveragePatterns,
  genericDirections,
  gsmPositions,
  gsmGrowthRates,
  mintzbergSchoolKeys,
  parseStoredStrategyData,
  spaceDimensions,
  spaceFactors,
  strategyCatalogPrompt,
  strategyClockPositions,
  strategyDataToForm,
  strategyDataToJson,
  strategyFormSchema,
  strategyToolKeys,
  valuePricePositions,
  type StrategyAiSuggestion,
  type StrategyForm,
  type StrategySourceType,
  type StoredStrategyData,
} from "@/lib/strategy-module-framework";

const GEMINI_TIMEOUT_MS = 25_000;
const MAX_REPORT_TEXT = 20_000;

export type StrategyPageData = {
  hasCompany: boolean;
  name: string;
  industry: string;
  country: string;
  createdAt: string | null;
  updatedAt: string | null;
  stored: StoredStrategyData | null;
  form: StrategyForm;
};

export type SaveStrategyResult = ActionResult;

class StrategyActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StrategyActionError";
  }
}

function isAbortLikeError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("name" in error)) return false;
  const name = String(error.name);
  return name === "AbortError" || name === "TimeoutError";
}

function googleSearchTools() {
  const tools = google.tools;
  if (!tools || typeof tools.googleSearch !== "function") return null;
  return {
    google_search: tools.googleSearch({}),
  };
}

export async function getStrategyPageData(): Promise<StrategyPageData> {
  await connection();
  const company = await getCurrentCompanyWithProfiles();
  if (!company) {
    return {
      hasCompany: false,
      name: "",
      industry: "",
      country: "ایران",
      createdAt: null,
      updatedAt: null,
      stored: null,
      form: strategyDataToForm(null),
    };
  }

  const pestel = parseStoredPestelIndicators(company.macroProfile?.indicators);
  const current = await getCurrentCompany();
  const profile = current
    ? await db.orm.public.StrategyProfile.where({ companyId: current.id })
        .select("structuredData", "createdAt", "updatedAt")
        .first()
    : null;
  const stored = parseStoredStrategyData(profile?.structuredData);

  return {
    hasCompany: true,
    name: company.name,
    industry: company.industry,
    country: pestel?.macroContext?.country ?? "ایران",
    createdAt: profile?.createdAt.toISOString() ?? company.createdAt.toISOString(),
    updatedAt: profile?.updatedAt.toISOString() ?? null,
    stored,
    form: strategyDataToForm(stored),
  };
}

export async function saveStrategyProfile(input: unknown): Promise<SaveStrategyResult> {
  const parsed = strategyFormSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات استراتژی معتبر نیست.");
  }

  const form = parsed.data as StrategyForm;
  const structured = compactStrategyData(form);

  try {
    await db.transaction(async (tx) => {
      const company = await getCurrentCompany(tx);
      if (!company) {
        throw new StrategyActionError("ابتدا محیط کلان را ذخیره کنید.");
      }

      const payload = {
        structuredData: strategyDataToJson(structured),
      };

      await tx.orm.public.StrategyProfile.select("id").upsert({
        create: { companyId: company.id, ...payload },
        update: payload,
        conflictOn: { companyId: company.id },
      });
    });
    revalidatePath("/strategy");
    revalidatePath("/reports");
    revalidatePath("/");
    return actionOk();
  } catch (error) {
    if (error instanceof StrategyActionError) return actionFail(error.message);
    return actionFail(logServerError(error, "ذخیره استراتژی انجام نشد."));
  }
}

const suggestionSchema = z.object({
  enabledTools: z.array(z.enum(strategyToolKeys)).min(1),
  mintzbergSchools: z
    .array(
      z.object({
        key: z.enum(mintzbergSchoolKeys),
        fit: z.number().int().min(1).max(5),
        note: z.string().trim().min(1).max(2000),
      }),
    )
    .min(1)
    .max(4),
  deliberateEmergentLevel: z.number().int().min(1).max(5),
  deliberateEmergentNote: z.string().trim().min(1).max(2000),
  genericDirection: z.enum(genericDirections),
  genericNarrative: z.string().trim().min(1).max(2000),
  strategyClock: z.enum(strategyClockPositions),
  clockNote: z.string().trim().min(1).max(2000),
  usp: z.string().trim().min(1).max(2000),
  positioningStatement: z.string().trim().min(1).max(2000),
  valuePrice: z.enum(valuePricePositions),
  competitiveRole: z.enum(competitiveRoles),
  competitiveNote: z.string().trim().min(1).max(2000),
  coveragePattern: z.enum(coveragePatterns),
  coverageApproach: z.enum(coverageApproaches),
  vision: z.string().trim().max(2000),
  mission: z.string().trim().max(2000),
  values: z.string().trim().max(2000),
  goals: z.string().trim().max(2000),
  swot: z.object({
    strengths: z.array(z.string().trim().min(1).max(280)).min(1).max(8),
    weaknesses: z.array(z.string().trim().min(1).max(280)).min(1).max(8),
    opportunities: z.array(z.string().trim().min(1).max(280)).min(1).max(8),
    threats: z.array(z.string().trim().min(1).max(280)).min(1).max(8),
    so: z.string().trim().min(1).max(2000),
    wo: z.string().trim().min(1).max(2000),
    st: z.string().trim().min(1).max(2000),
    wt: z.string().trim().min(1).max(2000),
  }),
  space: z.object({
    fs: z.array(z.object({ key: z.string(), score: z.number().int().min(1).max(6) })).min(1),
    is: z.array(z.object({ key: z.string(), score: z.number().int().min(1).max(6) })).min(1),
    es: z.array(z.object({ key: z.string(), score: z.number().int().min(-6).max(-1) })).min(1),
    ca: z.array(z.object({ key: z.string(), score: z.number().int().min(-6).max(-1) })).min(1),
  }),
  ifeScore: z.number().min(1).max(4),
  efeScore: z.number().min(1).max(4),
  gsmGrowth: z.enum(gsmGrowthRates),
  gsmPosition: z.enum(gsmPositions),
  fivePNotes: z.object({
    plan: z.string().trim().max(2000),
    pattern: z.string().trim().max(2000),
    position: z.string().trim().max(2000),
    perspective: z.string().trim().max(2000),
    ploy: z.string().trim().max(2000),
  }),
});

export type StrategyAiPayload = {
  suggestion: StrategyAiSuggestion;
  warnings: string[];
  usedGrounding: boolean;
  updatedAtUtc: string;
};

export type StrategyAiResult = ActionResult<StrategyAiPayload>;

function environmentPrompt(): Promise<string> {
  return getCurrentCompanyWithProfiles().then((company) => {
    if (!company) return "شرکت ثبت نشده است.";
    const pestel = parseStoredPestelIndicators(company.macroProfile?.indicators);
    const porter = parseStoredPorterIndicators(company.mesoProfile?.indicators);
    const micro = parseStoredMicroData(company.microProfile?.structuredData);
    return [
      `شرکت: ${company.name}`,
      `صنعت: ${company.industry}`,
      `کشور: ${pestel?.macroContext?.country ?? "ایران"}`,
      company.macroProfile
        ? hasFilledPestelIndicators(pestel)
          ? summarizePestelIndicators(pestel, {
              political: company.macroProfile.political,
              economic: company.macroProfile.economic,
              social: company.macroProfile.social,
              technological: company.macroProfile.technological,
              environmental: company.macroProfile.environmental,
              legal: company.macroProfile.legal,
            })
          : "PESTEL ساخت‌یافته ثبت نشده است."
        : "محیط کلان ثبت نشده است.",
      company.mesoProfile
        ? hasFilledPorterIndicators(porter)
          ? summarizePorterIndicators(porter, {
              rivalry: company.mesoProfile.rivalry,
              newEntrantsThreat: company.mesoProfile.newEntrantsThreat,
              substitutesThreat: company.mesoProfile.substitutesThreat,
              buyerPower: company.mesoProfile.buyerPower,
              supplierPower: company.mesoProfile.supplierPower,
            })
          : `پورتر: رقابت ${company.mesoProfile.rivalry}، تازه‌وارد ${company.mesoProfile.newEntrantsThreat}، جایگزین ${company.mesoProfile.substitutesThreat}، خریدار ${company.mesoProfile.buyerPower}، تأمین‌کننده ${company.mesoProfile.supplierPower}`
        : "پنج نیروی پورتر ثبت نشده است.",
      hasFilledMicroData(micro)
        ? summarizeMicroData(micro, company.microProfile)
        : "محیط خرد ساخت‌یافته ثبت نشده است.",
    ].join("\n");
  });
}

function allowedSpaceKeys(dimension: (typeof spaceDimensions)[number], key: string): boolean {
  return spaceFactors[dimension].some((factor) => factor.key === key);
}

function toSuggestion(
  raw: z.infer<typeof suggestionSchema>,
  sourceType: StrategySourceType,
  sourceUrls: string[],
  updatedAtUtc: string,
): StrategyAiSuggestion {
  const source = {
    sourceType,
    ...(sourceUrls.length > 0 ? { sourceUrls } : {}),
    updatedAtUtc,
  };

  const spaceFactorsStored = {
    fs: raw.space.fs
      .filter((item) => allowedSpaceKeys("fs", item.key))
      .map((item) => ({ key: item.key, score: item.score })),
    is: raw.space.is
      .filter((item) => allowedSpaceKeys("is", item.key))
      .map((item) => ({ key: item.key, score: item.score })),
    es: raw.space.es
      .filter((item) => allowedSpaceKeys("es", item.key))
      .map((item) => ({ key: item.key, score: item.score })),
    ca: raw.space.ca
      .filter((item) => allowedSpaceKeys("ca", item.key))
      .map((item) => ({ key: item.key, score: item.score })),
  };

  return {
    enabledTools: raw.enabledTools,
    foundations: {
      vision: raw.vision,
      mission: raw.mission,
      values: raw.values,
      goals: raw.goals,
      planningLevel: "marketing",
      timeHorizon: "medium_2_3",
      ...source,
    },
    positioning: {
      usp: raw.usp,
      statement: raw.positioningStatement,
      valuePrice: raw.valuePrice,
      strategyClock: raw.strategyClock,
      clockNote: raw.clockNote,
      ...source,
    },
    generic: {
      direction: raw.genericDirection,
      narrative: raw.genericNarrative,
      ...source,
    },
    competitive: {
      role: raw.competitiveRole,
      offensive: [],
      defensive: [],
      note: raw.competitiveNote,
      ...source,
    },
    targeting: {
      coveragePattern: raw.coveragePattern,
      coverageApproach: raw.coverageApproach,
      geScores: [],
      pvp: { personal: 0, value: 0, profitability: 0 },
      bcgProducts: [],
      ...source,
    },
    swot: {
      ...raw.swot,
      ...source,
    },
    space: {
      factors: spaceFactorsStored,
      ...source,
    },
    ie: {
      ifeScore: raw.ifeScore,
      efeScore: raw.efeScore,
      ifeFactors: [],
      efeFactors: [],
      ...source,
    },
    gsm: {
      growth: raw.gsmGrowth,
      position: raw.gsmPosition,
      ...source,
    },
    fiveP: {
      selected: ["plan", "pattern", "position", "perspective"],
      notes: raw.fivePNotes,
      ...source,
    },
    deliberateEmergent: {
      level: raw.deliberateEmergentLevel as 1 | 2 | 3 | 4 | 5,
      note: raw.deliberateEmergentNote,
      ...source,
    },
    schools: {
      items: raw.mintzbergSchools.map((item) => ({
        key: item.key,
        fit: item.fit,
        note: item.note,
        ...source,
      })),
      ...source,
    },
  };
}

async function generateStrategyObject(options: {
  system: string;
  prompt: string;
  useGrounding: boolean;
}): Promise<{ object: unknown; groundingUrls: string[]; usedGrounding: boolean }> {
  const tools = options.useGrounding ? googleSearchTools() : null;

  const run = async (withTools: boolean) => {
    const result = await generateText({
      model: getGeminiModel(),
      output: Output.object({
        schema: suggestionSchema,
        name: "StrategySynthesis",
        description: "پیشنهاد ساختاریافته استراتژی، مکتب مینتزبرگ و ماتریس‌ها به فارسی",
      }),
      ...(withTools && tools ? { tools } : {}),
      system: options.system,
      prompt: options.prompt,
      abortSignal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
      maxRetries: 0,
    });

    const groundingUrls = (result.sources ?? [])
      .filter((source) => source.sourceType === "url")
      .map((source) => source.url);

    return {
      object: result.output,
      groundingUrls: compactStrategySourceUrls(groundingUrls),
      usedGrounding: withTools,
    };
  };

  if (tools) {
    try {
      return await run(true);
    } catch (error) {
      if (isAbortLikeError(error)) throw error;
      logServerError(error, "جست‌وجوی وب برای پیشنهاد استراتژی در دسترس نبود.");
    }
  }

  return run(false);
}

const synthesisSystemPrompt = `شما مشاور استراتژی بازاریابی هستید.
فقط بر اساس واقعیت همان کسب‌وکار پیشنهاد بدهید. عدد یا واقعیتی که در ورودی نیست نسازید.
همه متن‌ها فارسی و به زبان مدیر باشند.
مکتب مینتزبرگ را از کاتالوگ انتخاب کنید و نقطه طیف برنامه‌ریزی‌شده/نوظهور را با تلاطم بازار توضیح دهید.
امتیاز SPACE برای FS و IS بین ۱ تا ۶ و برای ES و CA بین ۱- تا ۶- باشد. کلید عامل باید از کاتالوگ باشد.
IFE و EFE بین ۱ تا ۴ باشند.
خروجی را برای بررسی مدیر آماده کنید؛ چیزی را قطعی فرض نکنید.
فقط فیلدهای خواسته‌شده را برگردانید.`;

const webReportSchema = z.object({
  urls: z.array(z.string().trim().max(500)).max(5, "حداکثر ۵ لینک مجاز است.").default([]),
  reportText: z
    .string()
    .trim()
    .max(MAX_REPORT_TEXT, "متن گزارش نباید بیشتر از ۲۰۰۰۰ نویسه باشد.")
    .optional(),
});

export async function runStrategyAiSynthesis(): Promise<StrategyAiResult> {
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

    const generated = await generateStrategyObject({
      useGrounding: true,
      system: synthesisSystemPrompt,
      prompt: [
        await environmentPrompt(),
        "کاتالوگ ابزارها و مکاتب:",
        strategyCatalogPrompt(),
        "کلیدهای مجاز SPACE:",
        spaceDimensions
          .map((dimension) => `${dimension}: ${spaceFactors[dimension].map((factor) => factor.key).join(", ")}`)
          .join("\n"),
        "پیشنهاد مکتب یا ترکیب مکاتب، طیف برنامه‌ریزی، سه‌گانه پورتر، ساعت استراتژی، جایگاه رقابتی، SPACE، IE، GSM و پیش‌نویس SWOT/TOWS را برگردانید.",
      ].join("\n\n"),
    });

    const parsed = suggestionSchema.safeParse(generated.object);
    if (!parsed.success) {
      return actionFail("پیشنهاد هوشمند نتیجهٔ قابل استفاده‌ای برنگرداند. دوباره تلاش کنید.");
    }

    const updatedAtUtc = utcNowIso();
    return actionOk({
      suggestion: toSuggestion(parsed.data, "ai_research", generated.groundingUrls, updatedAtUtc),
      warnings: generated.usedGrounding
        ? []
        : ["جست‌وجوی وب در دسترس نبود و تحلیل با دانش مدل انجام شد."],
      usedGrounding: generated.usedGrounding,
      updatedAtUtc,
    });
  } catch (error) {
    if (isAbortLikeError(error)) {
      return actionFail("پیشنهاد هوشمند بیش از حد طول کشید. لطفاً دوباره تلاش کنید.");
    }
    return actionFail(logServerError(error, "پیشنهاد هوشمند استراتژی انجام نشد."));
  }
}

export async function extractStrategyFromWebReports(input: unknown): Promise<StrategyAiResult> {
  const parsedInput = webReportSchema.safeParse(input);
  if (!parsedInput.success) {
    return actionFail(parsedInput.error.issues[0]?.message ?? "اطلاعات گزارش سایت معتبر نیست.");
  }

  const urls = parsedInput.data.urls.map((url) => url.trim()).filter(Boolean);
  const reportText = parsedInput.data.reportText?.trim() ?? "";
  if (urls.length === 0 && reportText.length === 0) {
    return actionFail("حداقل یک لینک گزارش یا متن گزارش را وارد کنید.");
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

    const fetched = await Promise.all(urls.map((url) => fetchPublicUrlText(url)));
    const warnings = fetched.filter((item) => !item.ok).map((item) => item.message);
    const documents = fetched.filter((item) => item.ok);

    if (documents.length === 0 && reportText.length === 0) {
      return actionFail(
        [
          "هیچ محتوایی از لینک‌ها استخراج نشد.",
          ...warnings,
          "متن گزارش را در کادر جایگزین قرار دهید و دوباره تلاش کنید.",
        ].join(" "),
      );
    }

    const generated = await generateStrategyObject({
      useGrounding: false,
      system: `${synthesisSystemPrompt}
فقط بر اساس متن گزارش‌های داده‌شده و واقعیت کسب‌وکار پیشنهاد دهید.`,
      prompt: [
        await environmentPrompt(),
        "کاتالوگ ابزارها و مکاتب:",
        strategyCatalogPrompt(),
        documents.length > 0
          ? [
              "متن استخراج‌شده از لینک‌ها:",
              ...documents.map((item, index) => `منبع ${index + 1} (${item.url}):\n${item.text}`),
            ].join("\n\n")
          : "متن استخراج‌شده از لینک در دسترس نبود.",
        reportText ? `متن گزارش واردشده توسط مدیر:\n${reportText}` : "",
        `لینک‌های منبع: ${urls.join("، ") || "ثبت نشده"}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
    });

    const parsed = suggestionSchema.safeParse(generated.object);
    if (!parsed.success) {
      return actionFail("استخراج از گزارش نتیجهٔ قابل استفاده‌ای برنگرداند. دوباره تلاش کنید.");
    }

    const updatedAtUtc = utcNowIso();
    return actionOk({
      suggestion: toSuggestion(parsed.data, "web_report", urls, updatedAtUtc),
      warnings,
      usedGrounding: false,
      updatedAtUtc,
    });
  } catch (error) {
    if (isAbortLikeError(error)) {
      return actionFail("بررسی گزارش بیش از حد طول کشید. لطفاً دوباره تلاش کنید.");
    }
    return actionFail(logServerError(error, "استخراج استراتژی از گزارش سایت انجام نشد."));
  }
}
