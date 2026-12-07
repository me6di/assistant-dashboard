"use client";

import { surveyColumns } from "@/components/surveys/columns";
import { SurveyDialog } from "@/components/surveys/survey-dialog";
import { DataTable } from "@/components/ui/data-table";
import type { SavedSurvey } from "@/lib/survey-schema";

export function SurveysBoard({ surveys }: { surveys: SavedSurvey[] }) {
  return (
    <div className="flex flex-col gap-field">
      <div className="flex justify-start">
        <SurveyDialog />
      </div>
      <DataTable columns={surveyColumns} data={surveys} emptyMessage="هنوز نظرسنجی‌ای ثبت نشده است." />
    </div>
  );
}
