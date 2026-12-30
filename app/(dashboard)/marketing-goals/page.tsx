import { GoalSetter } from "@/components/marketing/goal-setter";
import { Card } from "@/components/ui/card";
import { getGoals } from "@/lib/actions/goal-actions";

export const maxDuration = 30;

export default async function MarketingGoalsPage() {
  const goals = await getGoals();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">اهداف بازاریابی</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          هدف خام را بنویسید تا به یک هدف مشخص، قابل اندازه‌گیری، در دسترس، واقع‌بینانه و زمان‌دار تبدیل شود.
        </p>
      </div>
      <Card>
        <GoalSetter savedGoals={goals} />
      </Card>
    </div>
  );
}
