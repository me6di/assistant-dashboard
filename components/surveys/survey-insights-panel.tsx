"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useServerAction } from "@/hooks/use-server-action";
import { analyzeSurveyResponses } from "@/lib/actions/survey-actions";
import type { SurveyInsight } from "@/lib/survey-schema";

const sections = [
  {
    key: "keyPainPoints",
    title: "نقاط درد",
    badgeClass: "bg-warning-soft text-warning",
  },
  {
    key: "audiencePersonaSignals",
    title: "نشانه‌های پرسونا",
    badgeClass: "bg-info-soft text-info",
  },
  {
    key: "actionableRecommendations",
    title: "پیشنهادهای عملیاتی",
    badgeClass: "bg-success-soft text-success",
  },
] as const;

export function SurveyInsightsPanel({ surveyId }: { surveyId: string }) {
  const { pending, error, run } = useServerAction();
  const [insights, setInsights] = useState<SurveyInsight | null>(null);

  function analyze() {
    run(
      () => analyzeSurveyResponses(surveyId),
      (result) => setInsights(result.insights),
    );
  }

  return (
    <section className="flex flex-col gap-field">
      <div className="flex flex-wrap items-center justify-between gap-field">
        <div>
          <h2 className="text-lg font-semibold leading-section">تحلیل هوشمند پاسخ‌ها</h2>
          <p className="mt-1 text-sm leading-body text-muted-foreground">
            خلاصه، نقاط درد، نشانه‌های مخاطب و پیشنهاد قابل اقدام از روی همین پاسخ‌ها ساخته می‌شود.
          </p>
        </div>
        <Button type="button" onClick={analyze} disabled={pending}>
          {pending ? "در حال تحلیل…" : insights ? "تحلیل دوباره" : "اجرای تحلیل"}
        </Button>
      </div>
      {error ? <p className="text-sm leading-body text-destructive">{error}</p> : null}
      {insights ? (
        <div className="flex flex-col gap-field">
          <Card>
            <h3 className="text-base font-semibold leading-section">خلاصه اجرایی</h3>
            <p className="mt-2 text-sm leading-body">{insights.executiveSummary}</p>
          </Card>
          {sections.map((section) => (
            <Card key={section.key}>
              <h3 className="text-base font-semibold leading-section">{section.title}</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {insights[section.key].map((item) => (
                  <li
                    key={item}
                    className={`inline-flex max-w-full rounded-full px-3 py-1 text-sm leading-body ${section.badgeClass}`}
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      ) : null}
    </section>
  );
}
