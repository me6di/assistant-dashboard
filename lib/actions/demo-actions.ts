"use server";

import { revalidatePath } from "next/cache";

import { actionFail, actionOk, type ActionResult } from "@/lib/action-result";
import { getCurrentCompany, upsertCurrentCompany } from "@/lib/company";
import { db } from "@/lib/db";
import {
  buildSepidarDemoDataset,
  demoMacroIndicatorsJson,
  demoMicroDataJson,
  demoPorterIndicatorsJson,
  demoStrategyDataJson,
} from "@/lib/demo-data";
import { logServerError } from "@/lib/server-log";

type Database = typeof db;
type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

const demoPaths = [
  "/",
  "/profile",
  "/micro-environment",
  "/strategy",
  "/marketing-goals",
  "/campaigns",
  "/surveys",
  "/finance",
  "/reports",
] as const;

function revalidateDemoPaths() {
  for (const path of demoPaths) {
    revalidatePath(path);
  }
  revalidatePath("/surveys", "layout");
}

async function clearCompanyRecords(
  tx: Transaction,
  companyId: string,
  options: { deleteCompany: boolean },
) {
  const surveys = await tx.orm.public.Survey.where({ companyId }).select("id").all();
  for (const survey of surveys) {
    await tx.orm.public.SurveyResponse.where({ surveyId: survey.id }).deleteAll();
    await tx.orm.public.SurveyQuestion.where({ surveyId: survey.id }).deleteAll();
  }

  await tx.orm.public.Survey.where({ companyId }).deleteAll();
  await tx.orm.public.Campaign.where({ companyId }).deleteAll();
  await tx.orm.public.Goal.where({ companyId }).deleteAll();
  await tx.orm.public.FeasibilityStudy.where({ companyId }).deleteAll();
  await tx.orm.public.MacroProfile.where({ companyId }).deleteAll();
  await tx.orm.public.MesoProfile.where({ companyId }).deleteAll();
  await tx.orm.public.MicroProfile.where({ companyId }).deleteAll();
  await tx.orm.public.StrategyProfile.where({ companyId }).deleteAll();

  if (options.deleteCompany) {
    await tx.orm.public.Company.where({ id: companyId }).delete();
  }
}

export async function seedRealisticDemoData(): Promise<ActionResult> {
  try {
    const dataset = buildSepidarDemoDataset();

    await db.transaction(async (tx) => {
      const existing = await getCurrentCompany(tx);
      if (existing) {
        await clearCompanyRecords(tx, existing.id, { deleteCompany: false });
      }

      const company = await upsertCurrentCompany(tx, dataset.company);

      await tx.orm.public.MacroProfile.create({
        companyId: company.id,
        political: dataset.macro.political,
        economic: dataset.macro.economic,
        social: dataset.macro.social,
        technological: dataset.macro.technological,
        environmental: dataset.macro.environmental,
        legal: dataset.macro.legal,
        indicators: demoMacroIndicatorsJson(dataset.macro.indicators),
      });
      await tx.orm.public.MesoProfile.create({
        companyId: company.id,
        rivalry: dataset.meso.rivalry,
        newEntrantsThreat: dataset.meso.newEntrantsThreat,
        substitutesThreat: dataset.meso.substitutesThreat,
        buyerPower: dataset.meso.buyerPower,
        supplierPower: dataset.meso.supplierPower,
        indicators: demoPorterIndicatorsJson(dataset.meso.indicators),
      });
      await tx.orm.public.MicroProfile.create({
        companyId: company.id,
        product: dataset.micro.product,
        price: dataset.micro.price,
        place: dataset.micro.place,
        promotion: dataset.micro.promotion,
        people: dataset.micro.people,
        process: dataset.micro.process,
        physicalEvidence: dataset.micro.physicalEvidence,
        structuredData: demoMicroDataJson(dataset.micro.structuredData),
      });
      await tx.orm.public.StrategyProfile.create({
        companyId: company.id,
        structuredData: demoStrategyDataJson(dataset.strategy),
      });

      for (const goal of dataset.goals) {
        await tx.orm.public.Goal.create({
          companyId: company.id,
          smartGoal: goal.smartGoal,
          metric: goal.metric,
          targetValue: goal.targetValue,
          deadline: goal.deadline,
        });
      }

      for (const campaign of dataset.campaigns) {
        await tx.orm.public.Campaign.create({
          companyId: company.id,
          name: campaign.name,
          targetAudience: campaign.targetAudience,
          budget: campaign.budget,
          startDate: campaign.startDate,
          endDate: campaign.endDate,
          status: campaign.status,
          promotionalTools: campaign.promotionalTools,
          actualSpend: campaign.actualSpend,
          actualRevenue: campaign.actualRevenue,
          leadsCount: campaign.leadsCount,
          conversionsCount: campaign.conversionsCount,
        });
      }

      for (const study of dataset.studies) {
        await tx.orm.public.FeasibilityStudy.create({
          companyId: company.id,
          title: study.title,
          description: study.description,
          fixedCosts: study.fixedCosts,
          variableCostPerUnit: study.variableCostPerUnit,
          sellingPricePerUnit: study.sellingPricePerUnit,
          expectedMonthlyUnits: study.expectedMonthlyUnits,
          initialInvestment: study.initialInvestment,
        });
      }

      for (const survey of dataset.surveys) {
        const createdSurvey = await tx.orm.public.Survey.select("id").create({
          companyId: company.id,
          title: survey.title,
          description: survey.description,
          status: survey.status,
          expiresAt: survey.expiresAt,
        });

        const questionIdByOrder = new Map<number, string>();
        for (const question of survey.questions) {
          const createdQuestion = await tx.orm.public.SurveyQuestion.select("id").create({
            surveyId: createdSurvey.id,
            prompt: question.prompt,
            type: question.type,
            options: question.options,
            order: question.order,
          });
          questionIdByOrder.set(question.order, createdQuestion.id);
        }

        for (const response of survey.responses) {
          await tx.orm.public.SurveyResponse.create({
            surveyId: createdSurvey.id,
            createdAt: response.createdAt,
            answers: response.answers.map((answer) => {
              const questionId = questionIdByOrder.get(answer.order);
              const question = survey.questions.find((item) => item.order === answer.order);
              if (!questionId || !question) {
                throw new Error("پاسخ نمونه با سوال نظرسنجی هم‌خوان نیست.");
              }
              return {
                questionId,
                type: question.type,
                value: answer.value,
              };
            }),
          });
        }
      }
    });

    revalidateDemoPaths();
    return actionOk();
  } catch (error) {
    return actionFail(logServerError(error, "بارگذاری داده‌های نمونه انجام نشد."));
  }
}

export async function clearWorkspaceData(): Promise<ActionResult> {
  try {
    await db.transaction(async (tx) => {
      const company = await getCurrentCompany(tx);
      if (!company) return;
      await clearCompanyRecords(tx, company.id, { deleteCompany: true });
    });
    revalidateDemoPaths();
    return actionOk();
  } catch (error) {
    return actionFail(logServerError(error, "پاک‌سازی داده‌ها انجام نشد."));
  }
}
