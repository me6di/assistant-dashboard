import { z } from "zod";

export const initialGoalSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(8, "هدف اولیه را کمی دقیق‌تر بنویسید.")
    .max(2000, "هدف اولیه نباید بیشتر از ۲۰۰۰ نویسه باشد."),
});

export type InitialGoalInput = z.infer<typeof initialGoalSchema>;

export const smartGoalSchema = z.object({
  specific: z.string().describe("نسخهٔ مشخص و بدون ابهام هدف، به فارسی"),
  target: z.string().describe("نتیجهٔ نهایی قابل پیگیری، در یک جملهٔ فارسی"),
  metric: z.string().describe("شاخص اندازه‌گیری با عدد، درصد یا نسبت مشخص"),
  achievable: z.string().describe("چرا این هدف با منابع معمول یک تیم بازاریابی شدنی است"),
  relevant: z.string().describe("ارتباط هدف با رشد بازاریابی کسب‌وکار"),
  deadline: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .describe("مهلت به صورت تاریخ میلادی YYYY-MM-DD"),
});

export type SmartGoal = z.infer<typeof smartGoalSchema>;

export type SavedMarketingGoal = {
  id: string;
  target: string;
  metric: string;
  deadline: string;
  createdAt: string;
};
