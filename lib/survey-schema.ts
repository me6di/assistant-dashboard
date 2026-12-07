import type { Models } from "@/prisma/schema";
import { z } from "zod";

import { contractEnum } from "@/lib/contract-enum";

export const surveyStatuses = contractEnum<Models.public_Survey["status"]>()([
  "ACTIVE",
  "INACTIVE",
]);
export const surveyQuestionTypes = contractEnum<Models.public_SurveyQuestion["type"]>()([
  "TEXT",
  "MULTIPLE_CHOICE",
  "LIKERT",
  "SEMANTIC_DIFFERENTIAL",
]);

export type SurveyStatus = (typeof surveyStatuses)[number];
export type SurveyQuestionType = (typeof surveyQuestionTypes)[number];

export const surveyStatusLabels: Record<SurveyStatus, string> = {
  ACTIVE: "فعال",
  INACTIVE: "غیرفعال",
};

export const surveyQuestionTypeLabels: Record<SurveyQuestionType, string> = {
  TEXT: "متنی",
  MULTIPLE_CHOICE: "چندگزینه‌ای",
  LIKERT: "لیکرت",
  SEMANTIC_DIFFERENTIAL: "طیف معنایی",
};

export const surveyStatusSchema = z.enum(surveyStatuses);
export const surveyQuestionTypeSchema = z.enum(surveyQuestionTypes);
export const storedOptionsSchema = z.array(z.string());

export function readStoredOptions(value: Models.public_SurveyQuestion["options"]): string[] {
  const parsed = storedOptionsSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error("گزینه‌های ذخیره‌شده معتبر نیستند.");
  }
  return parsed.data;
}

export const surveyFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "عنوان نظرسنجی را وارد کنید.")
    .max(160, "عنوان نباید بیشتر از ۱۶۰ نویسه باشد."),
  description: z
    .string()
    .trim()
    .max(2000, "توضیحات نباید بیشتر از ۲۰۰۰ نویسه باشد."),
});

export type SurveyFormInput = z.infer<typeof surveyFormSchema>;

export const surveyQuestionFormSchema = z
  .object({
    prompt: z
      .string()
      .trim()
      .min(2, "متن سوال را وارد کنید.")
      .max(500, "متن سوال نباید بیشتر از ۵۰۰ نویسه باشد."),
    type: z.enum(surveyQuestionTypes, { error: "نوع سوال را انتخاب کنید." }),
    optionsText: z.string(),
  })
  .superRefine((value, ctx) => {
    if (value.type === "TEXT") return;
    const options = storedOptionsSchema.safeParse(parseOptionsText(value.optionsText));
    if (!options.success || options.data.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["optionsText"],
        message: "حداقل دو گزینه وارد کنید.",
      });
    }
  });

export type SurveyQuestionFormInput = z.infer<typeof surveyQuestionFormSchema>;

export type SavedSurvey = {
  id: string;
  title: string;
  description: string | null;
  status: SurveyStatus;
  expiresAt: string | null;
  questionCount: number;
  createdAt: string;
};

export type SavedSurveyQuestion = {
  id: string;
  prompt: string;
  type: SurveyQuestionType;
  options: string[];
  order: number;
};

export function parseOptionsText(value: string): string[] {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}
