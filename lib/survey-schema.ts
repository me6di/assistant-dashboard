import type { Models } from "@/prisma/schema";
import { z } from "zod";

import { contractEnum } from "@/lib/contract-enum";
import { recordIdSchema } from "@/lib/ids";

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

export const publicSurveyClosedMessages = {
  inactive: "این پرسشنامه در حال حاضر پذیرای پاسخ نیست.",
  expired: "مهلت پاسخ به این پرسشنامه به پایان رسیده است.",
  empty: "این پرسشنامه هنوز سوالی برای پاسخ ندارد.",
  unavailable: "این پرسشنامه فعلاً آماده پاسخ‌دهی نیست.",
  missing: "این پرسشنامه پیدا نشد.",
  invalid: "پاسخ‌ها با سوال‌های پرسشنامه هم‌خوان نیست.",
} as const;

export type PublicSurveySummary = {
  id: string;
  title: string;
  description: string | null;
  expiresAt: string | null;
};

export type PublicSurveyView =
  | {
      availability: "open";
      survey: PublicSurveySummary;
      questions: SavedSurveyQuestion[];
    }
  | {
      availability: "inactive" | "expired" | "empty" | "unavailable";
      survey: PublicSurveySummary;
    };

const surveyAnswerValueSchema = z
  .string()
  .trim()
  .min(1, "این سوال را پاسخ دهید.")
  .max(2000, "پاسخ نباید بیشتر از ۲۰۰۰ نویسه باشد.");

export const surveyResponseInputSchema = z.object({
  surveyId: recordIdSchema,
  answers: z
    .array(
      z.object({
        questionId: recordIdSchema,
        value: z.string(),
      }),
    )
    .max(200, "تعداد پاسخ‌ها بیش از حد مجاز است."),
});

export type SurveyResponseInput = z.infer<typeof surveyResponseInputSchema>;

export type StoredSurveyAnswer = {
  questionId: string;
  type: SurveyQuestionType;
  value: string;
};

type AnswerableQuestion = {
  id: string;
  type: SurveyQuestionType;
  options: string[];
};

export function surveyQuestionIsAnswerable(question: AnswerableQuestion): boolean {
  if (question.type === "TEXT") return true;
  if (question.options.length < 2) return false;
  return new Set(question.options).size === question.options.length;
}

export type SurveyAnswerIssue = {
  questionId: string | null;
  message: string;
};

export function normalizeSurveyAnswers(
  answers: SurveyResponseInput["answers"],
  questions: AnswerableQuestion[],
): { ok: true; answers: StoredSurveyAnswer[] } | { ok: false; issues: SurveyAnswerIssue[] } {
  if (questions.length === 0) {
    return { ok: false, issues: [{ questionId: null, message: publicSurveyClosedMessages.empty }] };
  }
  if (questions.some((question) => !surveyQuestionIsAnswerable(question))) {
    return {
      ok: false,
      issues: [{ questionId: null, message: publicSurveyClosedMessages.unavailable }],
    };
  }

  const issues: SurveyAnswerIssue[] = [];
  const seen = new Set<string>();
  const valueByQuestion = new Map<string, string>();
  const questionById = new Map(questions.map((question) => [question.id, question]));

  for (const answer of answers) {
    if (seen.has(answer.questionId)) {
      issues.push({ questionId: answer.questionId, message: "هر سوال فقط یک پاسخ می‌پذیرد." });
      continue;
    }
    seen.add(answer.questionId);

    const question = questionById.get(answer.questionId);
    if (!question) {
      issues.push({ questionId: null, message: publicSurveyClosedMessages.invalid });
      continue;
    }

    const parsed = surveyAnswerValueSchema.safeParse(answer.value);
    if (!parsed.success) {
      issues.push({
        questionId: question.id,
        message: parsed.error.issues[0]?.message ?? "این سوال را پاسخ دهید.",
      });
      continue;
    }
    if (question.type !== "TEXT" && !question.options.includes(parsed.data)) {
      issues.push({
        questionId: question.id,
        message: "یکی از گزینه‌های همین سوال را انتخاب کنید.",
      });
      continue;
    }
    valueByQuestion.set(question.id, parsed.data);
  }

  for (const question of questions) {
    if (!valueByQuestion.has(question.id)) {
      issues.push({ questionId: question.id, message: "این سوال را پاسخ دهید." });
    }
  }

  if (issues.length > 0) return { ok: false, issues };

  return {
    ok: true,
    answers: questions.map((question) => ({
      questionId: question.id,
      type: question.type,
      value: valueByQuestion.get(question.id) ?? "",
    })),
  };
}

export const publicSurveyFormSchema = (questions: SavedSurveyQuestion[]) =>
  z
    .object({
      answers: z.record(z.string(), z.string()),
    })
    .superRefine((value, ctx) => {
      const normalized = normalizeSurveyAnswers(
        questions.map((question) => ({
          questionId: question.id,
          value: value.answers[question.id] ?? "",
        })),
        questions,
      );
      if (normalized.ok) return;
      for (const issue of normalized.issues) {
        ctx.addIssue({
          code: "custom",
          path: issue.questionId ? ["answers", issue.questionId] : ["answers"],
          message: issue.message,
        });
      }
    });

export type PublicSurveyFormValues = z.infer<ReturnType<typeof publicSurveyFormSchema>>;
