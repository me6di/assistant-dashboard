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
  responseCount: number;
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

const storedResponseAnswersSchema = z.array(
  z.object({
    questionId: z.string(),
    value: z.string(),
  }),
);

export type SurveyChoiceOptionStat = {
  label: string;
  count: number;
  percent: number;
};

export type SurveyChoiceResult = {
  kind: "choice";
  id: string;
  prompt: string;
  type: Exclude<SurveyQuestionType, "TEXT">;
  mean: number | null;
  scaleMax: number | null;
  options: SurveyChoiceOptionStat[];
};

export type SurveyTextAnswer = {
  value: string;
  createdAt: string;
};

export type SurveyTextResult = {
  kind: "text";
  id: string;
  prompt: string;
  type: "TEXT";
  answers: SurveyTextAnswer[];
};

export type SurveyQuestionResult = SurveyChoiceResult | SurveyTextResult;

export type SurveyResultRow = {
  createdAt: string;
  values: Record<string, string>;
};

export type SurveyResultsView = {
  survey: {
    id: string;
    title: string;
    description: string | null;
    status: SurveyStatus;
    questionCount: number;
    responseCount: number;
    latestResponseAt: string | null;
  };
  questions: SurveyQuestionResult[];
  rows: SurveyResultRow[];
};

function distributionPercents(counts: number[]): number[] {
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return counts.map(() => 0);

  const rounded = counts.map((count) => Math.round((count / total) * 1000) / 10);
  const drift = Math.round((100 - rounded.reduce((sum, value) => sum + value, 0)) * 10) / 10;
  if (drift !== 0) {
    let largest = 0;
    for (let index = 1; index < counts.length; index += 1) {
      if (counts[index] > counts[largest]) largest = index;
    }
    if (counts[largest] > 0) {
      rounded[largest] = Math.round((rounded[largest] + drift) * 10) / 10;
    }
  }
  return rounded;
}

export function aggregateSurveyResults(
  questions: SavedSurveyQuestion[],
  responses: { createdAt: string; answers: unknown }[],
): Pick<SurveyResultsView, "questions" | "rows"> {
  const choiceCounts = new Map<string, Map<string, number>>();
  const textAnswers = new Map<string, SurveyTextAnswer[]>();
  for (const question of questions) {
    if (question.type === "TEXT") textAnswers.set(question.id, []);
    else choiceCounts.set(question.id, new Map());
  }

  const rows: SurveyResultRow[] = responses.map((response) => {
    const parsed = storedResponseAnswersSchema.safeParse(response.answers);
    const values: Record<string, string> = {};
    if (!parsed.success) return { createdAt: response.createdAt, values };

    for (const answer of parsed.data) {
      if (values[answer.questionId] !== undefined) continue;
      values[answer.questionId] = answer.value;
      const counts = choiceCounts.get(answer.questionId);
      if (counts) counts.set(answer.value, (counts.get(answer.value) ?? 0) + 1);
      textAnswers.get(answer.questionId)?.push({
        value: answer.value,
        createdAt: response.createdAt,
      });
    }
    return { createdAt: response.createdAt, values };
  });

  return {
    rows,
    questions: questions.map((question) => {
      if (question.type === "TEXT") {
        return {
          kind: "text",
          id: question.id,
          prompt: question.prompt,
          type: "TEXT",
          answers: textAnswers.get(question.id) ?? [],
        };
      }

      const counts = choiceCounts.get(question.id) ?? new Map<string, number>();
      const known = question.options.map((label) => counts.get(label) ?? 0);
      const otherCount = [...counts.entries()]
        .filter(([label]) => !question.options.includes(label))
        .reduce((sum, [, count]) => sum + count, 0);
      const labels = otherCount > 0 ? [...question.options, "سایر"] : [...question.options];
      const rawCounts = otherCount > 0 ? [...known, otherCount] : known;
      const percents = distributionPercents(rawCounts);
      const scored = question.options.reduce(
        (total, label, index) => {
          const count = counts.get(label) ?? 0;
          return { sum: total.sum + count * (index + 1), count: total.count + count };
        },
        { sum: 0, count: 0 },
      );
      const scaled = question.type === "LIKERT" || question.type === "SEMANTIC_DIFFERENTIAL";

      return {
        kind: "choice",
        id: question.id,
        prompt: question.prompt,
        type: question.type,
        mean: scaled && scored.count > 0 ? Math.round((scored.sum / scored.count) * 10) / 10 : null,
        scaleMax: scaled ? question.options.length : null,
        options: labels.map((label, index) => ({
          label,
          count: rawCounts[index] ?? 0,
          percent: percents[index] ?? 0,
        })),
      };
    }),
  };
}

export const surveyInsightSchema = z.object({
  executiveSummary: z.string().describe("خلاصه اجرایی کوتاه به فارسی، حداکثر چهار جمله"),
  keyPainPoints: z
    .array(z.string())
    .min(1)
    .max(6)
    .describe("نقاط درد و چالش‌های اصلی مشتریان به فارسی"),
  audiencePersonaSignals: z
    .array(z.string())
    .min(1)
    .max(6)
    .describe("نشانه‌های پرسونای واقعی مخاطب به فارسی"),
  actionableRecommendations: z
    .array(z.string())
    .min(1)
    .max(6)
    .describe("پیشنهادهای عملیاتی قابل تبدیل به هدف SMART یا کمپین، به فارسی"),
});

export type SurveyInsight = z.infer<typeof surveyInsightSchema>;
