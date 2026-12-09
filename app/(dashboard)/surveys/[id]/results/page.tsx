import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { CopyPublicLinkButton } from "@/components/surveys/copy-public-link";
import { SurveyInsightsPanel } from "@/components/surveys/survey-insights-panel";
import { SurveyResultsBoard } from "@/components/surveys/survey-results-board";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { getSurveyResults } from "@/lib/actions/survey-actions";
import { surveyStatusLabels } from "@/lib/survey-schema";

export default async function SurveyResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const results = await getSurveyResults(id);
  if (!results) notFound();

  const { survey } = results;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-section">
      <div>
        <Link
          href="/surveys"
          className="text-sm font-medium text-muted-foreground transition-colors duration-(--duration-fast) ease-standard hover:text-foreground"
        >
          بازگشت به نظرسنجی‌ها
        </Link>
        <h1 className="mt-2 text-2xl font-semibold leading-title">{survey.title}</h1>
        {survey.description ? (
          <p className="mt-1 text-sm leading-body text-muted-foreground">{survey.description}</p>
        ) : null}
      </div>

      <div className="grid gap-field sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs font-medium leading-label text-muted-foreground">کل پاسخ‌ها</p>
          <p className="mt-2 text-3xl font-bold leading-kpi tabular-nums">{survey.responseCount}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium leading-label text-muted-foreground">تعداد سوالات</p>
          <p className="mt-2 text-3xl font-bold leading-kpi tabular-nums">{survey.questionCount}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium leading-label text-muted-foreground">وضعیت پرسشنامه</p>
          <div className="mt-3">
            <StatusBadge status={survey.status} label={surveyStatusLabels[survey.status]} />
          </div>
        </Card>
        <Card>
          <p className="text-xs font-medium leading-label text-muted-foreground">آخرین پاسخ</p>
          <p className="mt-2 text-sm font-semibold leading-body tabular-nums">
            {survey.latestResponseAt ?? "—"}
          </p>
        </Card>
      </div>

      {survey.responseCount === 0 ? (
        <Card className="flex flex-col gap-field">
          <h2 className="text-base font-semibold leading-section">هنوز پاسخی ثبت نشده است</h2>
          <p className="text-sm leading-body text-muted-foreground">
            لینک عمومی را برای مشتریان بفرستید. با رسیدن اولین پاسخ، توزیع سوال‌ها و تحلیل هوشمند اینجا دیده می‌شود.
          </p>
          <CopyPublicLinkButton surveyId={survey.id} />
        </Card>
      ) : (
        <>
          <SurveyResultsBoard surveyId={survey.id} questions={results.questions} rows={results.rows} />
          <SurveyInsightsPanel surveyId={survey.id} />
        </>
      )}
    </div>
  );
}
