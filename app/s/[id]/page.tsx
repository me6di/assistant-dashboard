import { connection } from "next/server";
import { notFound } from "next/navigation";

import { PublicSurveyForm } from "@/components/surveys/public-survey-form";
import { Card } from "@/components/ui/card";
import { getPublicSurvey } from "@/lib/actions/survey-actions";
import { formatUtcCalendar } from "@/lib/dates";
import { publicSurveyClosedMessages, type PublicSurveyView } from "@/lib/survey-schema";

function closedMessage(view: Exclude<PublicSurveyView, { availability: "open" }>): string {
  if (view.availability === "expired" && view.survey.expiresAt) {
    return `مهلت پاسخ به این پرسشنامه در ${formatUtcCalendar(view.survey.expiresAt)} به پایان رسیده است.`;
  }
  return publicSurveyClosedMessages[view.availability];
}

export default async function PublicSurveyPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const view = await getPublicSurvey(id);
  if (!view) notFound();

  return (
    <Card className="flex flex-col gap-field">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold leading-title">{view.survey.title}</h1>
        {view.survey.description ? (
          <p className="text-sm leading-body text-muted-foreground">{view.survey.description}</p>
        ) : null}
      </div>
      {view.availability === "open" ? (
        <PublicSurveyForm surveyId={view.survey.id} questions={view.questions} />
      ) : (
        <p className="text-sm leading-body text-muted-foreground">{closedMessage(view)}</p>
      )}
    </Card>
  );
}
