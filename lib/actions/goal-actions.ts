"use server";

import { generateObject } from "ai";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getGeminiModel } from "@/lib/ai";
import { getCurrentCompany, getCurrentCompanyWithProfiles } from "@/lib/company";
import { hasFilledStrategyData, parseStoredStrategyData, summarizeStrategyData } from "@/lib/strategy-module-framework";
import {
  formatUtcDate,
  formatUtcToday,
  isUtcCalendarAfterToday,
  parseUtcDate,
} from "@/lib/dates";
import { db } from "@/lib/db";
import {
  initialGoalSchema,
  marketingGoalPromptIssue,
  smartGoalGenerationSchema,
  smartGoalSchema,
  type SavedGoal,
  type SmartGoal,
} from "@/lib/goal-schema";
import { recordIdSchema } from "@/lib/ids";
import { logServerError } from "@/lib/server-log";

export type { SavedGoal, SmartGoal };

export type ShapeGoalResult = ActionResult<{
  goal: SmartGoal;
  saved: boolean;
  notice: string | null;
}>;

const GEMINI_TIMEOUT_MS = 25_000;

class GoalActionError extends Error {
  constructor(message: string) {
    super(message);
  }
}

function smartGoalSystemPrompt(today: string): string {
  return `شما برنامه‌ریز ارشد بازاریابی هستید.
ورودی مدیر یک «هدف اولیه و خام بازاریابی» است. آن را به یک هدف SMART تبدیل کنید:
- Specific (مشخص): نتیجهٔ دقیق و بدون ابهام باشد، نه یک فعالیت کلی.
- Measurable (قابل اندازه‌گیری): یک شاخص واحد و یک مقدار عددی هدف داشته باشد.
- Achievable (در دسترس): با منابع معمول یک تیم بازاریابی شرکت کوچک یا متوسط در بازهٔ اعلام‌شده شدنی باشد.
- Realistic (واقع‌بینانه): رشد افراطی یا اعداد غیرقابل دفاع نگذارید؛ اگر ورودی مبهم است فرض محافظه‌کارانه و شفاف بسازید.
- Time-bound (زمان‌دار): یک مهلت مشخص بگذارید.

تاریخ امروز به وقت UTC برابر ${today} است.

قواعد خروجی:
- همهٔ متن‌ها به فارسی باشند.
- اگر ورودی خیلی کوتاه، بی‌معنی، نامرتبط با بازاریابی، یا غیرقابل تبدیل به هدف SMART است، usable را false بگذارید و rejectionMessage را یک پیام فارسی شفاف بنویسید. در این حالت فیلدهای دیگر را با مقدار خنثی پر کنید و هدف نسازید.
- اگر ورودی قابل استفاده است، usable را true و rejectionMessage را null بگذارید.
- smartGoal همان جملهٔ اصلاح‌شدهٔ هدف باشد و هر پنج جزء SMART را در خود جمع کند.
- metric فقط نام شاخص و واحد آن باشد، نه عدد هدف.
- targetValue فقط عدد باشد (ممکن است اعشار داشته باشد). درصد را به صورت عدد بنویسید؛ مثلاً ۲۰ درصد یعنی 20.
- deadline فقط تاریخ میلادی با قالب YYYY-MM-DD باشد.
- deadline باید همیشه بعد از تاریخ امروز (${today}) باشد؛ تاریخ امروز یا گذشته مجاز نیست. مهلت حداکثر ۱۸ ماه بعد از ${today} باشد.
- اگر ورودی ناقص است، فرض معقول بازاریابی را داخل smartGoal شفاف کنید.
- اگر چکیده استراتژی شرکت آمده است، هدف را با USP، جهت رقابتی و مکتب استراتژی هم‌راستا کنید.
- فقط فیلدهای خواسته‌شده را برگردانید.`;
}

function isAbortLikeError(error: unknown): boolean {
  if (!error || typeof error !== "object" || !("name" in error)) return false;
  const name = String(error.name);
  return name === "AbortError" || name === "TimeoutError";
}

function revalidateGoalPaths() {
  revalidatePath("/marketing-goals");
  revalidatePath("/");
  revalidatePath("/reports");
}

export async function getGoals(): Promise<SavedGoal[]> {
  await connection();

  const rows = await db.orm.public.Goal.select(
    "id",
    "smartGoal",
    "metric",
    "targetValue",
    "deadline",
    "createdAt",
  )
    .orderBy((row) => row.createdAt.desc())
    .all();

  return rows.map((row) => ({
    id: row.id,
    smartGoal: row.smartGoal,
    metric: row.metric,
    targetValue: row.targetValue,
    deadline: formatUtcDate(row.deadline),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function shapeRawMarketingGoal(
  prompt: string,
): Promise<ShapeGoalResult> {
  const parsed = initialGoalSchema.safeParse({ prompt });
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "هدف اولیه معتبر نیست.");
  }

  const promptIssue = marketingGoalPromptIssue(parsed.data.prompt);
  if (promptIssue) {
    return actionFail(promptIssue);
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return actionFail("کلید GOOGLE_GENERATIVE_AI_API_KEY در محیط سرور تنظیم نشده است.");
  }

  const today = formatUtcToday();
  await connection();
  const profiles = await getCurrentCompanyWithProfiles();
  const strategySummary = summarizeStrategyData(
    parseStoredStrategyData(profiles?.strategyProfile?.structuredData),
  );
  let generated: unknown;
  try {
    const result = await generateObject({
      model: getGeminiModel(),
      schema: smartGoalGenerationSchema,
      schemaName: "SmartMarketingGoal",
      schemaDescription: "هدف بازاریابی ساخت‌یافته با فیلدهای SMART یا رد ورودی نامرتبط",
      system: smartGoalSystemPrompt(today),
      prompt: [
        `تاریخ امروز UTC: ${today}`,
        `هدف اولیه مدیر:\n${parsed.data.prompt}`,
        hasFilledStrategyData(parseStoredStrategyData(profiles?.strategyProfile?.structuredData))
          ? strategySummary
          : "استراتژی ساخت‌یافته ثبت نشده است.",
      ].join("\n\n"),
      abortSignal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
      maxRetries: 0,
    });
    generated = result.object;
  } catch (error) {
    if (isAbortLikeError(error)) {
      return actionFail("ساخت هدف بیش از حد طول کشید. لطفاً دوباره تلاش کنید.");
    }
    return actionFail(logServerError(error, "تبدیل هدف به ساختار SMART انجام نشد."));
  }

  const generation = smartGoalGenerationSchema.safeParse(generated);
  if (!generation.success) {
    return actionFail(
      "متن واردشده برای ساخت هدف بازاریابی کافی یا مرتبط نبود. یک هدف مشخص مثل افزایش فروش یا جذب سرنخ بنویسید.",
    );
  }

  if (!generation.data.usable) {
    const rejection = generation.data.rejectionMessage?.trim();
    return actionFail(
      rejection && rejection.length > 0
        ? rejection
        : "این متن هدف بازاریابی مشخصی نیست. نتیجهٔ مورد نظر را واضح‌تر بنویسید.",
    );
  }

  const goalParsed = smartGoalSchema.safeParse({
    smartGoal: generation.data.smartGoal,
    metric: generation.data.metric,
    targetValue: generation.data.targetValue,
    deadline: generation.data.deadline,
  });
  if (!goalParsed.success) {
    return actionFail("هدف ساخته‌شده کامل نبود. لطفاً ورودی را دقیق‌تر بنویسید و دوباره تلاش کنید.");
  }

  const goal = goalParsed.data;
  const deadline = parseUtcDate(goal.deadline);
  if (!deadline) {
    return actionFail("مهلت تولیدشده معتبر نیست.");
  }
  if (!isUtcCalendarAfterToday(deadline)) {
    return actionFail("مهلت تولیدشده باید بعد از تاریخ امروز باشد. دوباره تلاش کنید.");
  }

  try {
    const company = await getCurrentCompany();
    if (!company) {
      return actionOk({
        goal,
        saved: false,
        notice: "هدف ساخته شد، ولی چون محیط کلان ذخیره نشده در پایگاه داده نماند.",
      });
    }

    await db.orm.public.Goal.create({
      companyId: company.id,
      smartGoal: goal.smartGoal,
      metric: goal.metric,
      targetValue: String(goal.targetValue),
      deadline,
    });
    revalidateGoalPaths();
    return actionOk({ goal, saved: true, notice: null });
  } catch (error) {
    return actionOk({
      goal,
      saved: false,
      notice: logServerError(error, "هدف ساخته شد، ولی ذخیره در پایگاه داده انجام نشد."),
    });
  }
}

export async function deleteGoal(goalId: string): Promise<ActionResult> {
  const id = recordIdSchema.safeParse(goalId);
  if (!id.success) {
    return actionFail(id.error.issues[0]?.message ?? "شناسه معتبر نیست.");
  }

  try {
    await db.transaction(async (tx) => {
      const company = await getCurrentCompany(tx);
      if (!company) throw new GoalActionError("ابتدا محیط کلان را ذخیره کنید.");

      const existing = await tx.orm.public.Goal.where({
        id: id.data,
        companyId: company.id,
      })
        .select("id")
        .first();
      if (!existing) throw new GoalActionError("هدف پیدا نشد.");

      await tx.orm.public.Goal.where({ id: existing.id }).delete();
    });
    revalidateGoalPaths();
    return actionOk();
  } catch (error) {
    if (error instanceof GoalActionError) return actionFail(error.message);
    return actionFail(logServerError(error, "حذف هدف انجام نشد."));
  }
}
