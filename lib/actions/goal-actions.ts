"use server";

import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { db } from "@/lib/db";
import {
  initialGoalSchema,
  smartGoalSchema,
  type SavedGoal,
  type SmartGoal,
} from "@/lib/goal-schema";

export type { SavedGoal, SmartGoal };

export type ShapeGoalResult =
  | { ok: true; goal: SmartGoal; saved: boolean; notice: string | null }
  | { ok: false; message: string };

const systemPrompt = `شما برنامه‌ریز ارشد بازاریابی هستید.
ورودی مدیر یک «هدف اولیه و خام بازاریابی» است. آن را به یک هدف SMART تبدیل کنید:
- Specific (مشخص): نتیجهٔ دقیق و بدون ابهام باشد، نه یک فعالیت کلی.
- Measurable (قابل اندازه‌گیری): یک شاخص واحد و یک مقدار عددی هدف داشته باشد.
- Achievable (در دسترس): با منابع معمول یک تیم بازاریابی شرکت کوچک یا متوسط در بازهٔ اعلام‌شده شدنی باشد.
- Realistic (واقع‌بینانه): رشد افراطی یا اعداد غیرقابل دفاع نگذارید؛ اگر ورودی مبهم است فرض محافظه‌کارانه و شفاف بسازید.
- Time-bound (زمان‌دار): یک مهلت مشخص بگذارید.

قواعد خروجی:
- همهٔ متن‌ها به فارسی باشند.
- smartGoal همان جملهٔ اصلاح‌شدهٔ هدف باشد و هر پنج جزء SMART را در خود جمع کند.
- metric فقط نام شاخص و واحد آن باشد، نه عدد هدف.
- targetValue فقط عدد باشد (ممکن است اعشار داشته باشد). درصد را به صورت عدد بنویسید؛ مثلاً ۲۰ درصد یعنی 20.
- deadline فقط تاریخ میلادی با قالب YYYY-MM-DD باشد، از امروز تا حداکثر ۱۸ ماه آینده.
- اگر ورودی ناقص است، فرض معقول بازاریابی را داخل smartGoal شفاف کنید.
- فقط فیلدهای خواسته‌شده را برگردانید.`;

function isoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function formatTargetValue(value: unknown): string {
  return String(value);
}

export async function getGoals(): Promise<SavedGoal[]> {
  await connection();

  const rows = await db.orm.public.Goal.orderBy((row) =>
    row.createdAt.desc(),
  ).all();

  return rows.map((row) => ({
    id: row.id,
    smartGoal: row.smartGoal,
    metric: row.metric,
    targetValue: formatTargetValue(row.targetValue),
    deadline: isoDate(row.deadline),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function shapeRawMarketingGoal(
  prompt: string,
): Promise<ShapeGoalResult> {
  const parsed = initialGoalSchema.safeParse({ prompt });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "هدف اولیه معتبر نیست.",
    };
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return {
      ok: false,
      message: "کلید GOOGLE_GENERATIVE_AI_API_KEY در محیط سرور تنظیم نشده است.",
    };
  }

  let goal: SmartGoal;
  try {
    const result = await generateObject({
      model: google("gemini-2.0-flash"),
      schema: smartGoalSchema,
      schemaName: "SmartMarketingGoal",
      schemaDescription: "هدف بازاریابی ساخت‌یافته با فیلدهای SMART",
      system: systemPrompt,
      prompt: parsed.data.prompt,
    });
    goal = result.object;
  } catch (error) {
    console.error(
      error instanceof Error ? error.message : "shapeRawMarketingGoal failed",
    );
    return { ok: false, message: "تبدیل هدف به ساختار SMART انجام نشد." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(goal.deadline)) {
    return { ok: false, message: "مهلت تولیدشده معتبر نیست." };
  }

  const deadline = new Date(`${goal.deadline}T00:00:00.000Z`);
  if (Number.isNaN(deadline.getTime())) {
    return { ok: false, message: "مهلت تولیدشده معتبر نیست." };
  }

  try {
    const company = await db.orm.public.Company.orderBy((row) =>
      row.createdAt.asc(),
    ).first();
    if (!company) {
      return {
        ok: true,
        goal,
        saved: false,
        notice:
          "هدف ساخته شد، ولی چون پروفایل شرکت ذخیره نشده در پایگاه داده نماند.",
      };
    }

    await db.orm.public.Goal.create({
      companyId: company.id,
      smartGoal: goal.smartGoal,
      metric: goal.metric,
      targetValue: String(goal.targetValue),
      deadline,
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : "save goal failed");
    return {
      ok: true,
      goal,
      saved: false,
      notice: "هدف ساخته شد، ولی ذخیره در پایگاه داده انجام نشد.",
    };
  }

  revalidatePath("/marketing-goals");
  revalidatePath("/");
  return { ok: true, goal, saved: true, notice: null };
}
