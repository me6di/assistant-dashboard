import { z } from "zod";

import { utcDateSchema } from "@/lib/dates";

const deadlineMessage = "مهلت باید تاریخ میلادی معتبر با قالب YYYY-MM-DD باشد.";

export const initialGoalSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(8, "هدف اولیه خیلی کوتاه است. یک جملهٔ مشخص دربارهٔ نتیجهٔ بازاریابی بنویسید.")
    .max(2000, "هدف اولیه نباید بیشتر از ۲۰۰۰ نویسه باشد."),
});

const unclearGoalPromptMessage =
  "متن واردشده هدف بازاریابی قابل فهمی نیست. یک جملهٔ مشخص مثل افزایش فروش، جذب سرنخ یا رشد نرخ تبدیل بنویسید.";

export function marketingGoalPromptIssue(prompt: string): string | null {
  const letters = prompt.match(/\p{L}/gu) ?? [];
  if (letters.length < 6) return unclearGoalPromptMessage;

  const uniqueLetters = new Set(letters.map((letter) => letter.toLowerCase()));
  if (uniqueLetters.size < 3) return unclearGoalPromptMessage;

  return null;
}

export type InitialGoalInput = z.infer<typeof initialGoalSchema>;

export const smartGoalSchema = z.object({
  smartGoal: z
    .string()
    .describe("متن اصلاح‌شده و کامل هدف بازاریابی SMART به فارسی، در یک یا دو جمله"),
  metric: z
    .string()
    .describe("شاخص اندازه‌گیری مشخص با واحد، مثل تعداد سرنخ، درصد تبدیل یا درآمد"),
  targetValue: z
    .number()
    .describe("مقدار عددی هدف برای همان شاخص، بدون واحد و بدون جداکنندهٔ هزارگان"),
  deadline: utcDateSchema(deadlineMessage).describe("مهلت به صورت تاریخ میلادی YYYY-MM-DD"),
});

export type SmartGoal = z.infer<typeof smartGoalSchema>;

export const smartGoalGenerationSchema = z.object({
  usable: z
    .boolean()
    .describe("اگر ورودی یک هدف بازاریابی قابل تبدیل به SMART باشد true، وگرنه false"),
  rejectionMessage: z
    .string()
    .nullable()
    .describe("اگر usable برابر false است، یک پیام فارسی کوتاه برای مدیر؛ در غیر این صورت null"),
  smartGoal: z
    .string()
    .describe("متن اصلاح‌شده و کامل هدف بازاریابی SMART به فارسی، در یک یا دو جمله"),
  metric: z
    .string()
    .describe("شاخص اندازه‌گیری مشخص با واحد، مثل تعداد سرنخ، درصد تبدیل یا درآمد"),
  targetValue: z
    .number()
    .describe("مقدار عددی هدف برای همان شاخص، بدون واحد و بدون جداکنندهٔ هزارگان"),
  deadline: z
    .string()
    .describe("مهلت به صورت تاریخ میلادی YYYY-MM-DD بعد از تاریخ امروز؛ اگر usable false است می‌تواند خالی باشد"),
});

export type SavedGoal = {
  id: string;
  smartGoal: string;
  metric: string;
  targetValue: string;
  deadline: string;
  createdAt: string;
};
