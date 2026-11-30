"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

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
  return typeof value === "number" ? String(value) : value;
}

export function GoalSetter({ savedGoals }: { savedGoals: SavedGoal[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [goal, setGoal] = useState<SmartGoal | null>(null);
  const form = useForm<InitialGoalInput>({
    resolver: zodResolver(initialGoalSchema),
    defaultValues: { prompt: "" },
  });

  function onSubmit(values: InitialGoalInput) {
    setFormError(null);
    setNotice(null);
    startTransition(async () => {
      const result = await shapeRawMarketingGoal(values.prompt);
      if (!result.ok) {
        setFormError(result.message);
        return;
      }
      setGoal(result.goal);
      setNotice(result.notice);
      if (result.saved) router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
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
          {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
          <Button type="submit" disabled={pending}>
            {pending ? "در حال ساخت هدف…" : "تبدیل به هدف SMART"}
          </Button>
        </form>
      </Form>

      {goal ? (
        <div className="flex flex-col gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <h2 className="text-base font-semibold">هدف ساخت‌یافته</h2>
          {notice ? <p className="text-sm text-amber-700 dark:text-amber-400">{notice}</p> : null}
          <dl className="grid gap-3 sm:grid-cols-2">
            {fields.map((item) => (
              <div key={item.key} className={item.key === "smartGoal" ? "sm:col-span-2" : undefined}>
                <dt className="text-xs text-zinc-500">{item.label}</dt>
                <dd className="mt-1 text-sm whitespace-pre-wrap">{displayValue(goal, item.key)}</dd>
              </div>
            ))}
          </dl>
          <pre className="overflow-x-auto rounded-lg bg-zinc-100 p-3 text-xs leading-6 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
            {JSON.stringify(goal, null, 2)}
          </pre>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <h2 className="text-base font-semibold">اهداف ذخیره‌شده</h2>
        {savedGoals.length === 0 ? (
          <p className="text-sm text-zinc-500">هنوز هدفی برای این شرکت ذخیره نشده است.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {savedGoals.map((item) => (
              <li key={item.id} className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <p className="text-sm font-medium">{item.smartGoal}</p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
                  {item.metric} · مقدار هدف {item.targetValue}
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  مهلت {new Date(item.deadline).toLocaleDateString("fa-IR")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
