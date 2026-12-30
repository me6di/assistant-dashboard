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
import {
  compactMicroData,
  compactMicroSourceUrls,
  findMicroIndicatorByKey,
  findMicroQuestionByKey,
  microDataToForm,
  microDataToJson,
  microEnvironmentFormSchema,
  microIndicatorPrompt,
  microQuestionPrompt,
  parseStoredMicroData,
  syncLegacyMixFromMicro,
  type MicroEnvironmentForm,
  type MicroIndicatorGroupKey,
  type MicroLevel,
  type MicroQuestionSectionKey,
  type MicroSourceType,
  type StoredMicroData,
} from "@/lib/micro-framework";
import { parseStoredPestelIndicators, readMacroContext } from "@/lib/strategy-frameworks";
import { fetchPublicUrlText } from "@/lib/safe-url-fetch";
import { logServerError } from "@/lib/server-log";

const GEMINI_TIMEOUT_MS = 25_000;
const MAX_REPORT_TEXT = 20_000;

export type MicroEnvironmentView = {
  name: string;
  industry: string;
  country: string;
  createdAt: string;
  mix: {
    product: string;
    price: string;
    place: string;
    promotion: string;
    people: string;
    process: string;
    physicalEvidence: string;
  } | null;
  structuredData: StoredMicroData | null;
};

export type SaveMicroEnvironmentResult = ActionResult;

function text(value: string | null | undefined): string {
  return value ?? "";
}

export async function getMicroEnvironment(): Promise<MicroEnvironmentView | null> {
  await connection();
  const company = await getCurrentCompanyWithProfiles();
  if (!company) return null;

  const pestel = parseStoredPestelIndicators(company.macroProfile?.indicators);
  const structuredData = parseStoredMicroData(company.microProfile?.structuredData);
  const context = structuredData?.microContext;
  const macroContext = readMacroContext(pestel, company.industry);

  return {
    name: company.name,
    industry: company.industry,
    country: context?.country || macroContext.country,
    createdAt: company.createdAt.toISOString(),
    mix: company.microProfile
      ? {
          product: text(company.microProfile.product),
          price: text(company.microProfile.price),
          place: text(company.microProfile.place),
          promotion: text(company.microProfile.promotion),
          people: text(company.microProfile.people),
          process: text(company.microProfile.process),
          physicalEvidence: text(company.microProfile.physicalEvidence),
        }
      : null,
    structuredData,
  };
}

export async function getMicroEnvironmentForm(): Promise<{
  hasCompany: boolean;
  form: MicroEnvironmentForm;
}> {
  const view = await getMicroEnvironment();
  if (!view) {
    return {
      hasCompany: false,
      form: microDataToForm(null, { country: "ایران", industry: "" }),
    };
  }
  return {
    hasCompany: true,
    form: microDataToForm(view.structuredData, {
      country: view.country,
      industry: view.industry,
    }),
  };
}

export async function saveMicroEnvironment(
  input: unknown,
): Promise<SaveMicroEnvironmentResult> {
  const parsed = microEnvironmentFormSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات محیط خرد معتبر نیست.");
  }

  const form = parsed.data as MicroEnvironmentForm;
  const structured = compactMicroData(form);

  try {
    await db.transaction(async (tx) => {
      const company = await getCurrentCompany(tx);
      if (!company) {
        throw new MicroActionError("ابتدا محیط کلان را ذخیره کنید.");
      }

      const existing = await tx.orm.public.MicroProfile.where({ companyId: company.id })
        .select(
          "product",
          "price",
          "place",
          "promotion",
          "people",
          "process",
          "physicalEvidence",
        )
        .first();

      const mix = syncLegacyMixFromMicro(structured, existing);
      const payload = {
        ...mix,
        structuredData: microDataToJson(structured),
      };

      await tx.orm.public.MicroProfile.select("id").upsert({
        create: { companyId: company.id, ...payload },
        update: payload,
        conflictOn: { companyId: company.id },
      });
    });
    revalidatePath("/micro-environment");
    revalidatePath("/micro-environment/edit");
    revalidatePath("/reports");
    revalidatePath("/");
    return actionOk();
  } catch (error) {
    if (error instanceof MicroActionError) return actionFail(error.message);
    return actionFail(logServerError(error, "ذخیره محیط خرد انجام نشد."));
  }
}

class MicroActionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MicroActionError";
  }
}

const researchTargetSchema = z.enum(["questions", "indicators"]);

const researchContextSchema = z.object({
  country: z
    .string()
    .trim()
    .min(1, "کشور مورد نظر را وارد کنید.")
    .max(80, "نام کشور نباید بیشتر از ۸۰ نویسه باشد."),
  industry: z
    .string()
    .trim()
    .min(1, "نوع صنعت را وارد کنید.")
    .max(160, "نوع صنعت نباید بیشتر از ۱۶۰ نویسه باشد."),
  target: researchTargetSchema,
  keys: z
    .array(z.string().trim().min(1))
    .min(1, "حداقل یک مورد را انتخاب کنید.")
    .max(40, "تعداد موارد انتخاب‌شده بیش از حد مجاز است."),
});

const webReportSchema = researchContextSchema.extend({
  urls: z.array(z.string().trim().max(500)).max(5, "حداکثر ۵ لینک مجاز است.").default([]),
  reportText: z
    .string()
    .trim()
    .max(MAX_REPORT_TEXT, "متن گزارش نباید بیشتر از ۲۰۰۰۰ نویسه باشد.")
    .optional(),
});

const modelQuestionSchema = z.object({
  key: z.string(),
  level: z.number().int().min(1).max(5),
  answer: z.string().trim().min(1).max(2000),
  sourceUrls: z.array(z.string()).max(5).optional(),
  sourceNote: z.string().trim().max(280).optional(),
});

const modelIndicatorSchema = z.object({
  key: z.string(),
  value: z.string().trim().min(1).max(280),
  level: z.number().int().min(1).max(5),
  note: z.string().trim().max(280).optional(),
  sourceUrls: z.array(z.string()).max(5).optional(),
  sourceNote: z.string().trim().max(280).optional(),
});

const questionResultSchema = z.object({
  items: z.array(modelQuestionSchema).min(1),
});

const indicatorResultSchema = z.object({
  items: z.array(modelIndicatorSchema).min(1),
});

export type MicroResearchSuggestion = {
  key: string;
  target: "questions" | "indicators";
  section?: MicroQuestionSectionKey;
  group?: MicroIndicatorGroupKey;
  level: MicroLevel;
  answer?: string;
  value?: string;
  note?: string;
  sourceType: MicroSourceType;
  sourceUrls: string[];
  sourceNote: string;
  updatedAtUtc: string;
};

export type MicroResearchPayload = {
  results: MicroResearchSuggestion[];
  warnings: string[];
  usedGrounding: boolean;
  updatedAtUtc: string;
};

export type MicroResearchResult = ActionResult<MicroResearchPayload>;

function isAbortLikeError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("name" in error)) return false;
  const name = String(error.name);
  return name === "AbortError" || name === "TimeoutError";
}

function uniqueKeys(target: "questions" | "indicators", keys: string[]): string[] {
  const unique: string[] = [];
  for (const key of keys) {
    const found =
      target === "questions" ? findMicroQuestionByKey(key) : findMicroIndicatorByKey(key);
    if (!found) continue;
    if (!unique.includes(key)) unique.push(key);
  }
  return unique;
}

function catalogPrompt(target: "questions" | "indicators", keys: string[]): string {
  return keys
    .map((key) => {
      if (target === "questions") {
        const found = findMicroQuestionByKey(key);
        return found ? microQuestionPrompt(found.question) : null;
      }
      const found = findMicroIndicatorByKey(key);
      return found ? microIndicatorPrompt(found.indicator) : null;
    })
    .filter((line): line is string => Boolean(line))
    .join("\n\n");
}

function googleSearchTools() {
  const tools = google.tools;
  if (!tools || typeof tools.googleSearch !== "function") return null;
  return {
    google_search: tools.googleSearch({}),
  };
}

function sourceUrlsFromGeneration(
  modelUrls: string[] | undefined,
  groundingUrls: string[],
): string[] {
  return compactMicroSourceUrls([...(modelUrls ?? []), ...groundingUrls]);
}

function normalizeQuestionSuggestions(
  raw: unknown,
  keys: string[],
  sourceType: MicroSourceType,
  fallbackUrls: string[],
  updatedAtUtc: string,
): MicroResearchSuggestion[] | null {
  const parsed = questionResultSchema.safeParse(raw);
  if (!parsed.success) return null;
  const byKey = new Map(parsed.data.items.map((item) => [item.key, item]));
  const results: MicroResearchSuggestion[] = [];
  for (const key of keys) {
    const found = findMicroQuestionByKey(key);
    const item = byKey.get(key);
    if (!found || !item) continue;
    results.push({
      key,
      target: "questions",
      section: found.section,
      level: item.level as MicroLevel,
      answer: item.answer.slice(0, 2000),
      sourceType,
      sourceUrls: sourceUrlsFromGeneration(item.sourceUrls, fallbackUrls),
      sourceNote: (item.sourceNote ?? "").slice(0, 280),
      updatedAtUtc,
    });
  }
  return results.length > 0 ? results : null;
}

function normalizeIndicatorSuggestions(
  raw: unknown,
  keys: string[],
  sourceType: MicroSourceType,
  fallbackUrls: string[],
  updatedAtUtc: string,
): MicroResearchSuggestion[] | null {
  const parsed = indicatorResultSchema.safeParse(raw);
  if (!parsed.success) return null;
  const byKey = new Map(parsed.data.items.map((item) => [item.key, item]));
  const results: MicroResearchSuggestion[] = [];
  for (const key of keys) {
    const found = findMicroIndicatorByKey(key);
    const item = byKey.get(key);
    if (!found || !item) continue;
    results.push({
      key,
      target: "indicators",
      group: found.group,
      level: item.level as MicroLevel,
      value: item.value.slice(0, 280),
      note: (item.note ?? "").slice(0, 280),
      sourceType,
      sourceUrls: sourceUrlsFromGeneration(item.sourceUrls, fallbackUrls),
      sourceNote: (item.sourceNote ?? "").slice(0, 280),
      updatedAtUtc,
    });
  }
  return results.length > 0 ? results : null;
}

async function generateMicroObject(options: {
  system: string;
  prompt: string;
  useGrounding: boolean;
  target: "questions" | "indicators";
}): Promise<{ object: unknown; groundingUrls: string[]; usedGrounding: boolean }> {
  const tools = options.useGrounding ? googleSearchTools() : null;
  const schema = options.target === "questions" ? questionResultSchema : indicatorResultSchema;

  const run = async (withTools: boolean) => {
    const result = await generateText({
      model: getGeminiModel(),
      output: Output.object({
        schema,
        name: options.target === "questions" ? "MicroQuestionResearch" : "MicroIndicatorResearch",
        description:
          options.target === "questions"
            ? "سطح ارزیابی و پاسخ فارسی برای سوالات محیط خرد"
            : "مقدار، سطح وضعیت و یادداشت فارسی برای شاخص‌های محیط خرد",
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
      groundingUrls: compactMicroSourceUrls(groundingUrls),
      usedGrounding: withTools,
    };
  };

  if (tools) {
    try {
      return await run(true);
    } catch (error) {
      if (isAbortLikeError(error)) throw error;
      logServerError(error, "جست‌وجوی وب برای دیپ ریسرچ محیط خرد در دسترس نبود.");
    }
  }

  return run(false);
}

const researchSystemPrompt = `شما تحلیل‌گر محیط خرد و تحقیقات بازاریابی هستید.
فقط موارد خواسته‌شده را ارزیابی کنید.
سطح هر مورد باید عدد صحیح ۱ تا ۵ باشد: ۱ بحرانی یا نامشخص، ۵ بسیار مطلوب و شفاف.
پاسخ یا یادداشت فارسی، مشخص، و مستند به کشور و صنعت انتخاب‌شده باشد.
اگر آمار تازه‌ای ندارید، سطح را محافظه‌کارانه و نزدیک وضعیت متوسط انتخاب کنید و محدودیت داده را بنویسید.
اگر لینک منبع دارید، فقط نشانی http یا https برگردانید.
فقط فیلدهای خواسته‌شده را برگردانید.`;

export async function runMicroAiResearch(input: unknown): Promise<MicroResearchResult> {
  const parsed = researchContextSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات دیپ ریسرچ معتبر نیست.");
  }

  const keys = uniqueKeys(parsed.data.target, parsed.data.keys);
  if (keys.length === 0) {
    return actionFail("هیچ مورد معتبری برای دیپ ریسرچ انتخاب نشده است.");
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
    const generated = await generateMicroObject({
      useGrounding: true,
      target: parsed.data.target,
      system: researchSystemPrompt,
      prompt: [
        `کشور مورد نظر: ${parsed.data.country}`,
        `نوع صنعت: ${parsed.data.industry}`,
        parsed.data.target === "questions"
          ? "سوالات انتخاب‌شده محیط خرد:"
          : "شاخص‌های انتخاب‌شده محیط خرد:",
        catalogPrompt(parsed.data.target, keys),
        parsed.data.target === "questions"
          ? "برای هر سوال کلید، سطح ۱ تا ۵، پاسخ فارسی در فیلد answer، و در صورت وجود لینک منابع را برگردانید."
          : "برای هر شاخص کلید، مقدار عددی یا متنی در فیلد value، سطح ۱ تا ۵، یادداشت فارسی، و در صورت وجود لینک منابع را برگردانید.",
      ].join("\n\n"),
    });

    const updatedAtUtc = utcNowIso();
    const results =
      parsed.data.target === "questions"
        ? normalizeQuestionSuggestions(
            generated.object,
            keys,
            "ai_research",
            generated.groundingUrls,
            updatedAtUtc,
          )
        : normalizeIndicatorSuggestions(
            generated.object,
            keys,
            "ai_research",
            generated.groundingUrls,
            updatedAtUtc,
          );
    if (!results) {
      return actionFail("دیپ ریسرچ نتیجهٔ قابل استفاده‌ای برنگرداند. دوباره تلاش کنید.");
    }

    return actionOk({
      results,
      warnings: generated.usedGrounding
        ? []
        : ["جست‌وجوی وب در دسترس نبود و تحلیل با دانش مدل انجام شد."],
      usedGrounding: generated.usedGrounding,
      updatedAtUtc,
    });
  } catch (error) {
    if (isAbortLikeError(error)) {
      return actionFail("دیپ ریسرچ بیش از حد طول کشید. لطفاً دوباره تلاش کنید.");
    }
    return actionFail(logServerError(error, "دیپ ریسرچ هوش مصنوعی انجام نشد."));
  }
}

export async function extractMicroFromWebReports(
  input: unknown,
): Promise<MicroResearchResult> {
  const parsed = webReportSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات گزارش سایت معتبر نیست.");
  }

  const keys = uniqueKeys(parsed.data.target, parsed.data.keys);
  if (keys.length === 0) {
    return actionFail("هیچ مورد معتبری برای استخراج از گزارش انتخاب نشده است.");
  }

  const urls = parsed.data.urls.map((url) => url.trim()).filter(Boolean);
  if (urls.length > 5) {
    return actionFail("حداکثر ۵ لینک مجاز است.");
  }

  const reportText = parsed.data.reportText?.trim() ?? "";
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

    const generated = await generateMicroObject({
      useGrounding: false,
      target: parsed.data.target,
      system: `${researchSystemPrompt}
فقط بر اساس متن گزارش‌های داده‌شده پیشنهاد دهید. اگر گزارش برای موردی داده کافی ندارد، سطح را ۳ بگذارید و کمبود داده را بنویسید.`,
      prompt: [
        `کشور مورد نظر: ${parsed.data.country}`,
        `نوع صنعت: ${parsed.data.industry}`,
        parsed.data.target === "questions"
          ? "سوالات انتخاب‌شده محیط خرد:"
          : "شاخص‌های انتخاب‌شده محیط خرد:",
        catalogPrompt(parsed.data.target, keys),
        documents.length > 0
          ? [
              "متن استخراج‌شده از لینک‌ها:",
              ...documents.map(
                (item, index) => `منبع ${index + 1} (${item.url}):\n${item.text}`,
              ),
            ].join("\n\n")
          : "متن استخراج‌شده از لینک در دسترس نبود.",
        reportText ? `متن گزارش واردشده توسط مدیر:\n${reportText}` : "",
        `لینک‌های منبع: ${urls.join("، ") || "ثبت نشده"}`,
        parsed.data.target === "questions"
          ? "برای هر سوال کلید، سطح ۱ تا ۵، خلاصه مستند از گزارش در فیلد answer، و لینک‌های منبع را برگردانید."
          : "برای هر شاخص کلید، مقدار، سطح ۱ تا ۵، خلاصه مستند از گزارش، و لینک‌های منبع را برگردانید.",
      ]
        .filter(Boolean)
        .join("\n\n"),
    });

    const updatedAtUtc = utcNowIso();
    const results =
      parsed.data.target === "questions"
        ? normalizeQuestionSuggestions(generated.object, keys, "web_report", urls, updatedAtUtc)
        : normalizeIndicatorSuggestions(generated.object, keys, "web_report", urls, updatedAtUtc);
    if (!results) {
      return actionFail("استخراج از گزارش نتیجهٔ قابل استفاده‌ای برنگرداند. دوباره تلاش کنید.");
    }

    return actionOk({
      results: results.map((item) => ({
        ...item,
        sourceUrls: compactMicroSourceUrls([...item.sourceUrls, ...urls]),
        sourceType: "web_report" as const,
      })),
      warnings,
      usedGrounding: false,
      updatedAtUtc,
    });
  } catch (error) {
    if (isAbortLikeError(error)) {
      return actionFail("بررسی گزارش بیش از حد طول کشید. لطفاً دوباره تلاش کنید.");
    }
    return actionFail(logServerError(error, "استخراج محیط خرد از گزارش سایت انجام نشد."));
  }
}
