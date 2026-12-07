import Link from "next/link";
import { notFound } from "next/navigation";

import { QuestionBuilder } from "@/components/surveys/question-builder";
import { getSurveyBuilder } from "@/lib/actions/survey-actions";

export default async function SurveyBuildPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const builder = await getSurveyBuilder(id);
  if (!builder) notFound();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-section">
      <div>
        <Link
          href="/surveys"
          className="text-sm font-medium text-muted-foreground transition-colors duration-(--duration-fast) ease-standard hover:text-foreground"
        >
          بازگشت به نظرسنجی‌ها
        </Link>
        <h1 className="mt-2 text-2xl font-semibold leading-title">{builder.survey.title}</h1>
        {builder.survey.description ? (
          <p className="mt-1 text-sm leading-body text-muted-foreground">{builder.survey.description}</p>
        ) : (
          <p className="mt-1 text-sm leading-body text-muted-foreground">سوال‌های این پرسشنامه را اضافه کنید.</p>
        )}
      </div>
      <QuestionBuilder surveyId={builder.survey.id} questions={builder.questions} />
    </div>
  );
}
