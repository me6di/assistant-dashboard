"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  surveyQuestionTypeLabels,
  type SurveyQuestionResult,
  type SurveyResultRow,
} from "@/lib/survey-schema";

const chartFills = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
] as const;

function csvCell(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

function downloadResultsCsv(
  surveyId: string,
  questions: SurveyQuestionResult[],
  rows: SurveyResultRow[],
) {
  const header = ["زمان ثبت", ...questions.map((question) => question.prompt)];
  const body = rows.map((row) => [
    row.createdAt,
    ...questions.map((question) => row.values[question.id] ?? ""),
  ]);
  const csv = [header, ...body].map((line) => line.map(csvCell).join(",")).join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `survey-results-${surveyId}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function SurveyResultsBoard({
  surveyId,
  questions,
  rows,
}: {
  surveyId: string;
  questions: SurveyQuestionResult[];
  rows: SurveyResultRow[];
}) {
  return (
    <div className="flex flex-col gap-section">
      <div className="flex items-center justify-between gap-field">
        <h2 className="text-lg font-semibold leading-section">تحلیل سوال‌ها</h2>
        <Button
          type="button"
          variant="secondary"
          onClick={() => downloadResultsCsv(surveyId, questions, rows)}
        >
          خروجی CSV
        </Button>
      </div>
      {questions.map((question, questionIndex) => (
        <Card key={question.id} className="flex flex-col gap-field">
          <div>
            <p className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
              سوال {questionIndex + 1} · {surveyQuestionTypeLabels[question.type]}
            </p>
            <h3 className="mt-1 text-base font-semibold leading-section">{question.prompt}</h3>
          </div>
          {question.kind === "choice" ? (
            <div className="flex flex-col gap-3">
              {question.mean !== null && question.scaleMax !== null ? (
                <p className="text-sm leading-body text-muted-foreground">
                  میانگین امتیاز{" "}
                  <span className="font-semibold text-foreground tabular-nums">{question.mean}</span>
                  {" از "}
                  <span className="tabular-nums">{question.scaleMax}</span>
                </p>
              ) : null}
              {question.options.length === 0 ? (
                <p className="text-sm leading-body text-muted-foreground">گزینه‌ای برای این سوال ثبت نشده است.</p>
              ) : (
                question.options.map((option, optionIndex) => (
                  <div key={`${question.id}-${option.label}`} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-3 text-sm leading-body">
                      <span>{option.label}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {option.count} · {option.percent}٪
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${option.percent}%`,
                          background: chartFills[optionIndex % chartFills.length],
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : question.answers.length === 0 ? (
            <p className="text-sm leading-body text-muted-foreground">پاسخ متنی برای این سوال نیست.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {question.answers.map((answer, answerIndex) => (
                <li
                  key={`${question.id}-${answer.createdAt}-${answerIndex}`}
                  className="border-b border-border py-3 last:border-b-0"
                >
                  <p className="text-sm leading-body">{answer.value}</p>
                  <p className="mt-1 text-xs font-medium leading-label text-muted-foreground tabular-nums">
                    {answer.createdAt}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ))}
    </div>
  );
}
