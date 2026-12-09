"use server";

import { revalidatePath } from "next/cache";
import { connection } from "next/server";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getCurrentCompany } from "@/lib/company";
import { parseRecordId, recordIdSchema } from "@/lib/ids";
import { formatUtcDateOrNull, isUtcCalendarBeforeToday } from "@/lib/dates";
import { db } from "@/lib/db";
import { logServerError } from "@/lib/server-log";
import {
  normalizeSurveyAnswers,
  parseOptionsText,
  publicSurveyClosedMessages,
  readStoredOptions,
  storedOptionsSchema,
  surveyFormSchema,
  surveyQuestionFormSchema,
  surveyQuestionIsAnswerable,
  surveyQuestionTypeSchema,
  surveyResponseInputSchema,
  surveyStatusSchema,
  type PublicSurveyView,
  type SavedSurvey,
  type SavedSurveyQuestion,
  type SurveyFormInput,
  type SurveyQuestionFormInput,
  type SurveyResponseInput,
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
