"use server";

import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getGeminiModel } from "@/lib/ai";
import { utcNowIso } from "@/lib/dates";
import { fetchPublicUrlText } from "@/lib/safe-url-fetch";
import { logServerError } from "@/lib/server-log";
import {
  compactPestelSourceUrls,
  findPorterIndicatorByKey,
  porterIndicatorBenchmarkPrompt,
  porterSourceTypeSchema,
  type PorterForceKey,
  type PorterLevel,
  type PorterSourceType,
} from "@/lib/strategy-frameworks";

const GEMINI_TIMEOUT_MS = 25_000;
const MAX_REPORT_TEXT = 20_000;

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
  indicatorKeys: z
    .array(z.string().trim().min(1))
    .min(1, "حداقل یک شاخص را انتخاب کنید.")
    .max(42, "تعداد شاخص‌های انتخاب‌شده بیش از حد مجاز است."),
});

const webReportSchema = researchContextSchema.extend({
  urls: z
    .array(z.string().trim().max(500))
    .max(5, "حداکثر ۵ لینک مجاز است.")
    .default([]),
  reportText: z
    .string()
    .trim()
    .max(MAX_REPORT_TEXT, "متن گزارش نباید بیشتر از ۲۰۰۰۰ نویسه باشد.")
    .optional(),
});

const modelIndicatorSchema = z.object({
  key: z.string(),
  score: z.number().int().min(1).max(5),
  note: z.string().trim().min(1).max(280),
  sourceUrls: z.array(z.string()).max(5).optional(),
  sourceNote: z.string().trim().max(280).optional(),
});

const modelResultSchema = z.object({
  indicators: z.array(modelIndicatorSchema).min(1),
});

export type PorterResearchSuggestion = {
  key: string;
  force: PorterForceKey;
  score: PorterLevel;
  note: string;
  sourceType: PorterSourceType;
  sourceUrls: string[];
  sourceNote: string;
  updatedAtUtc: string;
};

export type PorterResearchPayload = {
  results: PorterResearchSuggestion[];
  warnings: string[];
  usedGrounding: boolean;
  updatedAtUtc: string;
};

export type PorterResearchResult = ActionResult<PorterResearchPayload>;

function isAbortLikeError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("name" in error)) return false;
  const name = String(error.name);
  return name === "AbortError" || name === "TimeoutError";
}

function uniqueIndicatorKeys(keys: string[]): string[] {
  const unique: string[] = [];
  for (const key of keys) {
    if (!findPorterIndicatorByKey(key)) continue;
    if (!unique.includes(key)) unique.push(key);
  }
  return unique;
}

function catalogPrompt(keys: string[]): string {
  return keys
    .map((key) => {
      const found = findPorterIndicatorByKey(key);
      return found ? porterIndicatorBenchmarkPrompt(found.indicator) : null;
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
  return compactPestelSourceUrls([...(modelUrls ?? []), ...groundingUrls]);
}

function normalizeSuggestions(
  raw: unknown,
  keys: string[],
  sourceType: PorterSourceType,
  fallbackUrls: string[],
  updatedAtUtc: string,
): PorterResearchSuggestion[] | null {
  const parsed = modelResultSchema.safeParse(raw);
  if (!parsed.success) return null;

  const byKey = new Map(parsed.data.indicators.map((item) => [item.key, item]));
  const results: PorterResearchSuggestion[] = [];

  for (const key of keys) {
    const found = findPorterIndicatorByKey(key);
    const item = byKey.get(key);
    if (!found || !item) continue;
    const sourceUrls = sourceUrlsFromGeneration(item.sourceUrls, fallbackUrls);
    results.push({
      key,
      force: found.force,
      score: item.score as PorterLevel,
      note: item.note.slice(0, 280),
      sourceType,
      sourceUrls,
      sourceNote: (item.sourceNote ?? "").slice(0, 280),
      updatedAtUtc,
    });
  }

  return results.length > 0 ? results : null;
}

async function generatePorterObject(options: {
  system: string;
  prompt: string;
  useGrounding: boolean;
}): Promise<{ object: unknown; groundingUrls: string[]; usedGrounding: boolean }> {
  const tools = options.useGrounding ? googleSearchTools() : null;

  const run = async (withTools: boolean) => {
    const result = await generateText({
      model: getGeminiModel(),
      output: Output.object({
        schema: modelResultSchema,
        name: "PorterResearch",
        description: "سطح فشار پیشنهادی و یادداشت فارسی برای شاخص‌های پنج نیروی پورتر",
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
      groundingUrls: compactPestelSourceUrls(groundingUrls),
      usedGrounding: withTools,
    };
  };

  if (tools) {
    try {
      return await run(true);
    } catch (error) {
      if (isAbortLikeError(error)) throw error;
      logServerError(error, "جست‌وجوی وب برای دیپ ریسرچ پورتر در دسترس نبود.");
    }
  }

  return run(false);
}

const researchSystemPrompt = `شما تحلیل‌گر رقابت صنعت و پنج نیروی پورتر هستید.
فقط شاخص‌های خواسته‌شده را ارزیابی کنید.
سطح هر شاخص باید عدد صحیح ۱ تا ۵ باشد و دقیقاً با معیار همان سطح در کاتالوگ داده‌شده منطبق شود.
سطح ۱ یعنی فشار خیلی کم / وضعیت مساعد و سطح ۵ یعنی فشار خیلی زیاد / وضعیت بحرانی.
جهت شاخص‌های معکوس را رعایت کنید: موانع ورود بالا، هزینه تغییر بالا، وفاداری قوی یا واکنش تهاجمی شرکت‌های فعلی باید فشار کمتری بگیرند.
یادداشت هر شاخص فارسی، مشخص، حداکثر ۲۸۰ نویسه، و مستند به کشور و صنعت انتخاب‌شده باشد.
اگر آمار یا روند تازه‌ای ندارید، سطح را محافظه‌کارانه و نزدیک فشار متوسط انتخاب کنید و در یادداشت محدودیت داده را بنویسید.
اگر لینک منبع دارید، فقط نشانی http یا https برگردانید.
فقط فیلدهای خواسته‌شده را برگردانید.`;

export async function runPorterAiResearch(input: unknown): Promise<PorterResearchResult> {
  const parsed = researchContextSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات دیپ ریسرچ معتبر نیست.");
  }

  const keys = uniqueIndicatorKeys(parsed.data.indicatorKeys);
  if (keys.length === 0) {
    return actionFail("هیچ شاخص معتبری برای دیپ ریسرچ انتخاب نشده است.");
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
    const generated = await generatePorterObject({
      useGrounding: true,
      system: researchSystemPrompt,
      prompt: [
        `کشور مورد نظر: ${parsed.data.country}`,
        `نوع صنعت: ${parsed.data.industry}`,
        "شاخص‌های انتخاب‌شده و معیار پنج‌سطحی شدت فشار آن‌ها:",
        catalogPrompt(keys),
        "برای هر شاخص کلید، سطح فشار ۱ تا ۵ در فیلد score، یادداشت فارسی، و در صورت وجود لینک منابع را برگردانید.",
      ].join("\n\n"),
    });

    const updatedAtUtc = utcNowIso();
    const results = normalizeSuggestions(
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

export async function extractPorterFromWebReports(
  input: unknown,
): Promise<PorterResearchResult> {
  const parsed = webReportSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات گزارش سایت معتبر نیست.");
  }

  const keys = uniqueIndicatorKeys(parsed.data.indicatorKeys);
  if (keys.length === 0) {
    return actionFail("هیچ شاخص معتبری برای استخراج از گزارش انتخاب نشده است.");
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

    const generated = await generatePorterObject({
      useGrounding: false,
      system: `${researchSystemPrompt}
فقط بر اساس متن گزارش‌های داده‌شده سطح را پیشنهاد دهید. اگر گزارش برای شاخصی داده کافی ندارد، سطح را ۳ بگذارید و کمبود داده را در یادداشت بنویسید.`,
      prompt: [
        `کشور مورد نظر: ${parsed.data.country}`,
        `نوع صنعت: ${parsed.data.industry}`,
        "شاخص‌های انتخاب‌شده و معیار پنج‌سطحی شدت فشار آن‌ها:",
        catalogPrompt(keys),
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
        "برای هر شاخص کلید، سطح فشار ۱ تا ۵ در فیلد score، خلاصه مستند از گزارش، و لینک‌های منبع را برگردانید.",
      ]
        .filter(Boolean)
        .join("\n\n"),
    });

    const updatedAtUtc = utcNowIso();
    const results = normalizeSuggestions(
      generated.object,
      keys,
      "web_report",
      urls,
      updatedAtUtc,
    );
    if (!results) {
      return actionFail("استخراج از گزارش نتیجهٔ قابل استفاده‌ای برنگرداند. دوباره تلاش کنید.");
    }

    return actionOk({
      results: results.map((item) => ({
        ...item,
        sourceUrls: compactPestelSourceUrls([...item.sourceUrls, ...urls]),
        sourceType: porterSourceTypeSchema.parse("web_report"),
      })),
      warnings,
      usedGrounding: false,
      updatedAtUtc,
    });
  } catch (error) {
    if (isAbortLikeError(error)) {
      return actionFail("بررسی گزارش بیش از حد طول کشید. لطفاً دوباره تلاش کنید.");
    }
    return actionFail(logServerError(error, "استخراج شاخص‌ها از گزارش سایت انجام نشد."));
  }
}
