"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { GoalDeleteButton } from "@/components/marketing/goal-delete-button";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { shapeRawMarketingGoal } from "@/lib/actions/goal-actions";
import { formatUtcDateWords } from "@/lib/dates";
import {
  initialGoalSchema,
  type InitialGoalInput,
  type SavedGoal,
  type SmartGoal,
} from "@/lib/goal-schema";

const fields: { key: keyof SmartGoal; label: string }[] = [
  { key: "smartGoal", label: "هدف اصلاح‌شده (SMART)" },
  { key: "metric", label: "شاخص اندازه‌گیری" },
  { key: "targetValue", label: "مقدار هدف" },
  { key: "deadline", label: "مهلت" },
];

function displayValue(goal: SmartGoal, key: keyof SmartGoal): string {
  const value = goal[key];
  if (key === "deadline" && typeof value === "string") {
    return formatUtcDateWords(value);
  }
  return typeof value === "number" ? String(value) : value;
}

export function GoalSetter({ savedGoals }: { savedGoals: SavedGoal[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [goal, setGoal] = useState<SmartGoal | null>(null);
  const form = useForm<InitialGoalInput>({
    resolver: zodResolver(initialGoalSchema),
    defaultValues: { prompt: "" },
  });

  async function onSubmit(values: InitialGoalInput) {
    setNotice(null);
    setFormError(null);
    setPending(true);
    try {
      const result = await shapeRawMarketingGoal(values.prompt);
      if (!result.ok) {
        setFormError(result.message);
        return;
      }
      setGoal(result.goal);
      setNotice(result.notice);
      if (result.saved) router.refresh();
    } catch {
      setFormError("ساخت هدف انجام نشد. اتصال را بررسی کنید و دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-section">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-field">
          <FormField
            control={form.control}
            name="prompt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>هدف اولیه و خام بازاریابی</FormLabel>
                <FormControl>
                  <Input
                    placeholder="مثلاً فروش اینستاگرام را تا عید بیشتر کنیم"
                    disabled={pending}
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  جملهٔ خام مدیر را بنویسید تا به یک هدف مشخص، قابل اندازه‌گیری، در دسترس، واقع‌بینانه و زمان‌دار تبدیل شود.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          {formError ? <p className="text-sm leading-body text-destructive">{formError}</p> : null}
          <Button type="submit" disabled={pending}>
            {pending ? "در حال ساخت هدف…" : "تبدیل به هدف SMART"}
          </Button>
        </form>
      </Form>

      {goal ? (
        <div className="flex flex-col gap-3 border-t border-border pt-4">
          <h2 className="text-base font-semibold leading-section">هدف ساخت‌یافته</h2>
          {notice ? <p className="text-sm leading-body text-warning">{notice}</p> : null}
          <dl className="grid gap-3 sm:grid-cols-2">
            {fields.map((item) => (
              <div key={item.key} className={item.key === "smartGoal" ? "sm:col-span-2" : undefined}>
                <dt className="text-xs font-medium leading-label text-muted-foreground">{item.label}</dt>
                <dd className="mt-1 text-sm leading-body whitespace-pre-wrap tabular-nums">
                  {displayValue(goal, item.key)}
                </dd>
              </div>
            ))}
          </dl>
          <pre className="overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs leading-label text-foreground">
            {JSON.stringify(goal, null, 2)}
          </pre>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <h2 className="text-base font-semibold leading-section">اهداف ذخیره‌شده</h2>
        {savedGoals.length === 0 ? (
          <p className="text-sm leading-body text-muted-foreground">هنوز هدفی برای این شرکت ذخیره نشده است.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {savedGoals.map((item) => (
              <li key={item.id} className="rounded-lg border border-border p-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium leading-body">{item.smartGoal}</p>
                    <p className="mt-1 text-sm leading-body text-muted-foreground tabular-nums">
                      {item.metric} · مقدار هدف {item.targetValue}
                    </p>
                    <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
                      مهلت {formatUtcDateWords(item.deadline)}
                    </p>
                  </div>
                  <GoalDeleteButton goalId={item.id} title={item.smartGoal} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
