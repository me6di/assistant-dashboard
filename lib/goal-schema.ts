import { z } from "zod";

import { utcDateSchema } from "@/lib/dates";

const deadlineMessage = "مهلت باید تاریخ میلادی معتبر با قالب YYYY-MM-DD باشد.";

export const initialGoalSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(8, "هدف اولیه را کمی دقیق‌تر بنویسید.")
    .max(2000, "هدف اولیه نباید بیشتر از ۲۰۰۰ نویسه باشد."),
});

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

export type SavedGoal = {
  id: string;
  smartGoal: string;
  metric: string;
  targetValue: string;
  deadline: string;
  createdAt: string;
};
