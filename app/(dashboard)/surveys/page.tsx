import { SurveysBoard } from "@/components/surveys/surveys-board";
import { getSurveys } from "@/lib/actions/survey-actions";

export default async function SurveysPage() {
  const surveys = await getSurveys();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">تحقیقات بازار و فرم‌ساز</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          پرسشنامه‌ها را ببینید، پرسشنامه تازه بسازید و سوال‌های هر کدام را در فرم‌ساز تنظیم کنید.
        </p>
      </div>
      <SurveysBoard surveys={surveys} />
    </div>
  );
}
