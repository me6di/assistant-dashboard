"use server";

import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { db } from "@/lib/db";
import {
  initialGoalSchema,
  smartGoalSchema,
  type SavedMarketingGoal,
  type SmartGoal,
} from "@/lib/marketing-goal-schema";

export type { SavedMarketingGoal, SmartGoal };

export type ShapeGoalResult =
  | { ok: true; goal: SmartGoal; saved: boolean; notice: string | null }
  | { ok: false; message: string };

const systemPrompt = `شما دستیار برنامه‌ریزی بازاریابی هستید.
مدیر یک هدف خام می‌دهد. آن را به یک هدف SMART تبدیل کنید:
Specific (مشخص)، Measurable (قابل اندازه‌گیری)، Achievable (دست‌یافتنی)، Relevant (مرتبط)، Time-bound (زمان‌دار).
قواعد:
- همهٔ متن‌ها به فارسی باشند.
- deadline فقط تاریخ میلادی با قالب YYYY-MM-DD باشد و در بازهٔ واقع‌بینانه، حداکثر ۱۸ ماه آینده، قرار گیرد.
- metric باید عدد، درصد یا نسبت قابل سنجش داشته باشد.
- target نتیجهٔ نهایی و قابل پیگیری باشد، نه یک فعالیت مبهم.
- اگر ورودی ناقص است، فرض معقول بازاریابی را داخل فیلدها شفاف کنید.
- فقط فیلدهای خواسته‌شده را برگردانید.`;

function isoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export async function getMarketingGoals(): Promise<SavedMarketingGoal[]> {
  await connection();

  const rows = await db.orm.public.MarketingGoal.orderBy((row) => row.createdAt.desc()).all();

  return rows.map((row) => ({
    id: row.id,
    target: row.target,
    metric: row.metric,
    deadline: isoDate(row.deadline),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function shapeMarketingGoal(prompt: string): Promise<ShapeGoalResult> {
  const parsed = initialGoalSchema.safeParse({ prompt });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "هدف اولیه معتبر نیست." };
  }

  if (!process.env.OPENAI_API_KEY) {
    return { ok: false, message: "کلید OPENAI_API_KEY در محیط سرور تنظیم نشده است." };
  }

  let goal: SmartGoal;
  try {
    const result = await generateObject({
      model: openai("gpt-4o-mini"),
      schema: smartGoalSchema,
      schemaName: "SmartMarketingGoal",
      schemaDescription: "هدف بازاریابی ساخت‌یافته بر اساس چارچوب SMART",
      system: systemPrompt,
      prompt: parsed.data.prompt,
    });
    goal = result.object;
  } catch (error) {
    console.error(error instanceof Error ? error.message : "shapeMarketingGoal failed");
    return { ok: false, message: "تبدیل هدف به ساختار SMART انجام نشد." };
  }

  const deadline = new Date(`${goal.deadline}T00:00:00.000Z`);
  if (Number.isNaN(deadline.getTime())) {
    return { ok: false, message: "مهلت تولیدشده معتبر نیست." };
  }

  try {
    const company = await db.orm.public.Company.orderBy((row) => row.createdAt.asc()).first();
    if (!company) {
      return {
        ok: true,
        goal,
        saved: false,
        notice: "هدف ساخته شد، ولی چون پروفایل شرکت ذخیره نشده در پایگاه داده نماند.",
      };
    }

    await db.orm.public.MarketingGoal.create({
      companyId: company.id,
      target: goal.target,
      metric: goal.metric,
      deadline,
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : "save marketing goal failed");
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
