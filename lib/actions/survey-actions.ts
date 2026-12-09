"use server";

import { google } from "@ai-sdk/google";
import { generateObject } from "ai";
import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getCurrentCompany } from "@/lib/company";
import { parseRecordId, recordIdSchema } from "@/lib/ids";
import { formatUtcDateOrNull, formatUtcTimestamp, isUtcCalendarBeforeToday } from "@/lib/dates";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/server-log";
import {
  aggregateSurveyResults,
  normalizeSurveyAnswers,
  parseOptionsText,
  publicSurveyClosedMessages,
  readStoredOptions,
  storedOptionsSchema,
  surveyFormSchema,
  surveyInsightSchema,
  surveyQuestionFormSchema,
  surveyQuestionIsAnswerable,
  surveyQuestionTypeLabels,
  surveyQuestionTypeSchema,
  surveyResponseInputSchema,
  surveyStatusSchema,
  type PublicSurveyView,
  type SavedSurvey,
  type SavedSurveyQuestion,
  type SurveyFormInput,
  type SurveyInsight,
  type SurveyQuestionFormInput,
  type SurveyResponseInput,
  type SurveyResultsView,
} from "@/lib/survey-schema";

export type { SavedSurvey, SavedSurveyQuestion };

export type SurveyActionResult = ActionResult;

export async function getSurveys(): Promise<SavedSurvey[]> {
  await connection();

  const rows = await db.orm.public.Survey.select(
    "id",
    "title",
    "description",
    "status",
    "expiresAt",
    "createdAt",
  )
    .include("questions", (questions) => questions.count())
    .include("responses", (responses) => responses.count())
    .orderBy((row) => row.createdAt.desc())
    .all();

  return rows.map((row) => {
    const status = surveyStatusSchema.safeParse(row.status);
    if (!status.success) {
      throw new Error("وضعیت نظرسنجی ذخیره‌شده شناخته‌شده نیست.");
    }

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      status: status.data,
      expiresAt: formatUtcDateOrNull(row.expiresAt),
      questionCount: row.questions,
      responseCount: row.responses,
      createdAt: row.createdAt.toISOString(),
    };
  });
}

export async function createSurvey(input: SurveyFormInput): Promise<SurveyActionResult> {
  const parsed = surveyFormSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات نظرسنجی معتبر نیست.");
  }

  try {
    const company = await getCurrentCompany();
    if (!company) {
      return actionFail("ابتدا پروفایل شرکت را ذخیره کنید.");
    }

    await db.orm.public.Survey.create({
      companyId: company.id,
      title: parsed.data.title,
      description: parsed.data.description ? parsed.data.description : null,
      status: "ACTIVE",
      expiresAt: null,
    });
    revalidatePath("/surveys");
    return actionOk();
  } catch (error) {
    return actionFail(logServerError(error, "ذخیره نظرسنجی در پایگاه داده انجام نشد."));
  }
}

export async function getSurveyBuilder(surveyId: string): Promise<{
  survey: Pick<SavedSurvey, "id" | "title" | "description">;
  questions: SavedSurveyQuestion[];
} | null> {
  const id = parseRecordId(surveyId);
  await connection();

  const survey = await db.orm.public.Survey.select("id", "title", "description")
    .where((row) => row.id.eq(id))
    .first();
  if (!survey) return null;

  const questions = await db.orm.public.SurveyQuestion.select(
    "id",
    "prompt",
    "type",
    "options",
    "order",
  )
    .where((row) => row.surveyId.eq(id))
    .orderBy((row) => row.order.asc())
    .all();

  return {
    survey: {
      id: survey.id,
      title: survey.title,
      description: survey.description,
    },
    questions: questions.map((row) => {
      const type = surveyQuestionTypeSchema.safeParse(row.type);
      if (!type.success) {
        throw new Error("نوع سوال ذخیره‌شده شناخته‌شده نیست.");
      }

      return {
        id: row.id,
        prompt: row.prompt,
        type: type.data,
        options: readStoredOptions(row.options),
        order: row.order,
      };
    }),
  };
}

export async function createSurveyQuestion(
  surveyId: string,
  input: SurveyQuestionFormInput,
): Promise<SurveyActionResult> {
  const id = recordIdSchema.safeParse(surveyId);
  if (!id.success) {
    return actionFail(id.error.issues[0]?.message ?? "شناسه معتبر نیست.");
  }

  const parsed = surveyQuestionFormSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? "اطلاعات سوال معتبر نیست.");
  }

  const options = parsed.data.type === "TEXT" ? [] : parseOptionsText(parsed.data.optionsText);

  try {
    const saved = await db.transaction(async (tx) => {
      const survey = await tx.orm.public.Survey.select("id")
        .where((row) => row.id.eq(id.data))
        .forUpdate()
        .first();
      if (!survey) return false;

      const totals = await tx.orm.public.SurveyQuestion.where((row) =>
        row.surveyId.eq(id.data),
      ).aggregate((aggregate) => ({
        maxOrder: aggregate.max("order"),
      }));

      await tx.orm.public.SurveyQuestion.create({
        surveyId: id.data,
        prompt: parsed.data.prompt,
        type: parsed.data.type,
        options,
        order: (totals.maxOrder ?? 0) + 1,
      });
      return true;
    });

    if (!saved) {
      return actionFail("نظرسنجی پیدا نشد.");
    }
    revalidatePath(`/surveys/${id.data}/build`);
    revalidatePath("/surveys");
    return actionOk();
  } catch (error) {
    return actionFail(logServerError(error, "ذخیره سوال در پایگاه داده انجام نشد."));
  }
}

export async function getPublicSurvey(surveyId: string): Promise<PublicSurveyView | null> {
  const id = recordIdSchema.safeParse(surveyId);
  if (!id.success) return null;
  await connection();

  const survey = await db.orm.public.Survey.select(
    "id",
    "title",
    "description",
    "status",
    "expiresAt",
  )
    .where((row) => row.id.eq(id.data))
    .first();
  if (!survey) return null;

  const summary = {
    id: survey.id,
    title: survey.title,
    description: survey.description,
    expiresAt: formatUtcDateOrNull(survey.expiresAt),
  };
  const status = surveyStatusSchema.safeParse(survey.status);
  if (!status.success || status.data !== "ACTIVE") {
    return { availability: "inactive", survey: summary };
  }
  if (survey.expiresAt && isUtcCalendarBeforeToday(survey.expiresAt)) {
    return { availability: "expired", survey: summary };
  }

  const rows = await db.orm.public.SurveyQuestion.select(
    "id",
    "prompt",
    "type",
    "options",
    "order",
  )
    .where((row) => row.surveyId.eq(id.data))
    .orderBy((row) => row.order.asc())
    .all();

  const questions: SavedSurveyQuestion[] = [];
  for (const row of rows) {
    const type = surveyQuestionTypeSchema.safeParse(row.type);
    const options = storedOptionsSchema.safeParse(row.options);
    if (!type.success || !options.success) {
      return { availability: "unavailable", survey: summary };
    }
    questions.push({
      id: row.id,
      prompt: row.prompt,
      type: type.data,
      options: options.data,
      order: row.order,
    });
  }

  if (questions.length === 0) return { availability: "empty", survey: summary };
  if (questions.some((question) => !surveyQuestionIsAnswerable(question))) {
    return { availability: "unavailable", survey: summary };
  }
  return { availability: "open", survey: summary, questions };
}

export async function submitSurveyResponse(input: SurveyResponseInput): Promise<SurveyActionResult> {
  const parsed = surveyResponseInputSchema.safeParse(input);
  if (!parsed.success) {
    return actionFail(parsed.error.issues[0]?.message ?? publicSurveyClosedMessages.invalid);
  }

  try {
    const failure = await db.transaction(async (tx) => {
      const survey = await tx.orm.public.Survey.select("id", "status", "expiresAt")
        .where((row) => row.id.eq(parsed.data.surveyId))
        .forNoKeyUpdate()
        .first();
      if (!survey) return publicSurveyClosedMessages.missing;

      const status = surveyStatusSchema.safeParse(survey.status);
      if (!status.success || status.data !== "ACTIVE") return publicSurveyClosedMessages.inactive;
      if (survey.expiresAt && isUtcCalendarBeforeToday(survey.expiresAt)) {
        return publicSurveyClosedMessages.expired;
      }

      const rows = await tx.orm.public.SurveyQuestion.select("id", "type", "options", "order")
        .where((row) => row.surveyId.eq(parsed.data.surveyId))
        .orderBy((row) => row.order.asc())
        .forUpdate()
        .all();

      const questions: { id: string; type: SavedSurveyQuestion["type"]; options: string[] }[] = [];
      for (const row of rows) {
        const type = surveyQuestionTypeSchema.safeParse(row.type);
        const options = storedOptionsSchema.safeParse(row.options);
        if (!type.success || !options.success) return publicSurveyClosedMessages.unavailable;
        questions.push({ id: row.id, type: type.data, options: options.data });
      }

      const normalized = normalizeSurveyAnswers(parsed.data.answers, questions);
      if (!normalized.ok) {
        return normalized.issues[0]?.message ?? publicSurveyClosedMessages.invalid;
      }

      await tx.orm.public.SurveyResponse.create({
        surveyId: parsed.data.surveyId,
        answers: normalized.answers.map((answer) => ({
          questionId: answer.questionId,
          type: answer.type,
          value: answer.value,
        })),
      });
      return null;
    });

    if (failure) return actionFail(failure);
    revalidatePath(`/s/${parsed.data.surveyId}`);
    return actionOk();
  } catch (error) {
    return actionFail(logServerError(error, "ثبت پاسخ پرسشنامه انجام نشد."));
  }
}

export async function getSurveyResults(surveyId: string): Promise<SurveyResultsView | null> {
  const id = recordIdSchema.safeParse(surveyId);
  if (!id.success) return null;
  await connection();

  const survey = await db.orm.public.Survey.select("id", "title", "description", "status")
    .where((row) => row.id.eq(id.data))
    .first();
  if (!survey) return null;

  const status = surveyStatusSchema.safeParse(survey.status);
  if (!status.success) {
    throw new Error("وضعیت نظرسنجی ذخیره‌شده شناخته‌شده نیست.");
  }

  const questionRows = await db.orm.public.SurveyQuestion.select(
    "id",
    "prompt",
    "type",
    "options",
    "order",
  )
    .where((row) => row.surveyId.eq(id.data))
    .orderBy((row) => row.order.asc())
    .all();

  const questions: SavedSurveyQuestion[] = [];
  for (const row of questionRows) {
    const type = surveyQuestionTypeSchema.safeParse(row.type);
    const options = storedOptionsSchema.safeParse(row.options);
    if (!type.success || !options.success) {
      throw new Error("سوال ذخیره‌شده معتبر نیست.");
    }
    questions.push({
      id: row.id,
      prompt: row.prompt,
      type: type.data,
      options: options.data,
      order: row.order,
    });
  }

  const responseRows = await db.orm.public.SurveyResponse.select("answers", "createdAt")
    .where((row) => row.surveyId.eq(id.data))
    .orderBy((row) => row.createdAt.desc())
    .all();

  const responses = responseRows.map((row) => ({
    createdAt: row.createdAt.toISOString(),
    answers: row.answers,
  }));
  const aggregated = aggregateSurveyResults(questions, responses);

  return {
    survey: {
      id: survey.id,
      title: survey.title,
      description: survey.description,
      status: status.data,
      questionCount: questions.length,
      responseCount: responses.length,
      latestResponseAt: responses[0] ? formatUtcTimestamp(responses[0].createdAt) : null,
    },
    questions: aggregated.questions.map((question) =>
      question.kind === "text"
        ? {
            ...question,
            answers: question.answers.map((answer) => ({
              ...answer,
              createdAt: formatUtcTimestamp(answer.createdAt),
            })),
          }
        : question,
    ),
    rows: aggregated.rows.map((row) => ({
      ...row,
      createdAt: formatUtcTimestamp(row.createdAt),
    })),
  };
}

const insightSystemPrompt = `شما تحلیل‌گر تحقیقات بازار هستید.
ورودی، تجمیع پاسخ‌های یک پرسشنامه مشتریان است. از همین داده‌ها یک جمع‌بندی فارسی و قابل اقدام بسازید.

قواعد:
- فقط از عددها و نقل‌های موجود در ورودی نتیجه بگیرید. آمار تازه نسازید.
- executiveSummary حداکثر چهار جمله و کوتاه باشد.
- keyPainPoints چالش‌ها و نارضایتی‌های اصلی مشتریان است.
- audiencePersonaSignals نشانه‌های پرسونای واقعی مخاطب است، مثل اولویت، حساسیت قیمت یا زبان نیاز.
- actionableRecommendations پیشنهاد عملیاتی است که بشود آن را به هدف SMART یا کمپین تبدیل کرد.
- اگر داده کم است، همین را شفاف بگویید و پیشنهاد محافظه‌کارانه بدهید.
- همه متن‌ها فارسی باشند.`;

function surveyInsightPrompt(view: SurveyResultsView): string {
  const lines = [
    `عنوان: ${view.survey.title}`,
    view.survey.description ? `توضیح: ${view.survey.description}` : "",
    `تعداد پاسخ: ${view.survey.responseCount}`,
    `تعداد سوال: ${view.survey.questionCount}`,
  ];

  for (const question of view.questions) {
    if (question.kind === "text") {
      lines.push(`سوال متنی: ${question.prompt}`);
      for (const answer of question.answers.slice(0, 20)) {
        lines.push(`- ${answer.value.slice(0, 400)}`);
      }
      continue;
    }

    lines.push(`سوال ${surveyQuestionTypeLabels[question.type]}: ${question.prompt}`);
    for (const option of question.options) {
      lines.push(`- ${option.label}: ${option.count} (${option.percent}٪)`);
    }
    if (question.mean !== null && question.scaleMax !== null) {
      lines.push(`میانگین امتیاز: ${question.mean} از ${question.scaleMax}`);
    }
  }

  return lines.filter(Boolean).join("\n");
}

export async function analyzeSurveyResponses(
  surveyId: string,
): Promise<ActionResult<{ insights: SurveyInsight }>> {
  const id = recordIdSchema.safeParse(surveyId);
  if (!id.success) {
    return actionFail(id.error.issues[0]?.message ?? "شناسه معتبر نیست.");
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
    const view = await getSurveyResults(id.data);
    if (!view) return actionFail("نظرسنجی پیدا نشد.");
    if (view.survey.responseCount === 0) {
      return actionFail("برای تحلیل هوشمند، حداقل یک پاسخ لازم است.");
    }

    const result = await generateObject({
      model: google("gemini-3.8-flash"),
      schema: surveyInsightSchema,
      schemaName: "SurveyInsights",
      schemaDescription: "تحلیل فارسی پاسخ‌های پرسشنامه",
      system: insightSystemPrompt,
      prompt: surveyInsightPrompt(view),
    });
    return actionOk({ insights: result.object });
  } catch (error) {
    return actionFail(logServerError(error, "تحلیل هوشمند پاسخ‌ها انجام نشد."));
  }
}
