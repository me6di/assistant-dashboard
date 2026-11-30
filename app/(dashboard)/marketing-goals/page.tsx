import { Suspense } from "react";

import { GoalSetter } from "@/components/marketing/goal-setter";
import { Card } from "@/components/ui/card";
import { getGoals, type SavedGoal } from "@/lib/actions/goal-actions";

export default function MarketingGoalsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">در حال بارگذاری اهداف…</p>}>
      <MarketingGoalsContent />
    </Suspense>
  );
}

async function MarketingGoalsContent() {
  let goals: SavedGoal[] = [];
  let warning: string | null = null;
  try {
    goals = await getGoals();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "goals load failed");
    warning = "خواندن اهداف از پایگاه داده ممکن نشد.";
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">اهداف بازاریابی</h1>
        <p className="mt-1 text-sm text-zinc-500">
          هدف خام را بنویسید تا به یک هدف مشخص، قابل اندازه‌گیری، در دسترس، واقع‌بینانه و زمان‌دار تبدیل شود.
        </p>
      </div>
      {warning ? <p className="text-sm text-red-600">{warning}</p> : null}
      <Card>
        <GoalSetter savedGoals={goals} />
      </Card>
    </div>
  );
}
