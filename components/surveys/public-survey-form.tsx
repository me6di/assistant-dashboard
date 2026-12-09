"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { useServerAction } from "@/hooks/use-server-action";
import { submitSurveyResponse } from "@/lib/actions/survey-actions";
import {
  publicSurveyFormSchema,
  type PublicSurveyFormValues,
  type SavedSurveyQuestion,
} from "@/lib/survey-schema";

function defaultAnswers(questions: SavedSurveyQuestion[]): Record<string, string> {
  return Object.fromEntries(
    questions.map((question) => {
      if (question.type !== "SEMANTIC_DIFFERENTIAL") return [question.id, ""];
      const middle = question.options[Math.floor((question.options.length - 1) / 2)] ?? "";
      return [question.id, middle];
    }),
  );
}

function ChoiceField({
  question,
  value,
  disabled,
  onChange,
}: {
  question: SavedSurveyQuestion;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2" role="radiogroup" aria-label={question.prompt}>
      {question.options.map((option, index) => {
        const optionId = `${question.id}-${index}`;
        return (
          <label
            key={optionId}
            htmlFor={optionId}
            className="flex cursor-pointer items-center gap-3 rounded-md border border-border bg-background px-3 py-2 text-sm leading-body text-foreground has-[:checked]:border-primary has-[:checked]:bg-muted/60"
          >
            <input
              id={optionId}
              type="radio"
              name={question.id}
              value={option}
              checked={value === option}
              disabled={disabled}
              onChange={() => onChange(option)}
              className="size-4 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <span>{option}</span>
          </label>
        );
      })}
    </div>
  );
}

function SemanticField({
  question,
  value,
  disabled,
  onChange,
}: {
  question: SavedSurveyQuestion;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const selected = question.options.includes(value) ? question.options.indexOf(value) : 0;
  const current = question.options[selected] ?? question.options[0] ?? "";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3 text-xs font-medium leading-label text-muted-foreground">
        <span>{question.options[0]}</span>
        <span className="text-end">{question.options[question.options.length - 1]}</span>
      </div>
      <Slider
        min={0}
        max={question.options.length - 1}
        step={1}
        value={[selected]}
        disabled={disabled}
        aria-label={question.prompt}
        onValueChange={(next) => {
          const step = next[0] ?? 0;
          onChange(question.options[step] ?? current);
        }}
      />
      <p className="text-sm leading-body text-foreground">{current}</p>
    </div>
  );
}

export function PublicSurveyForm({
  surveyId,
  questions,
}: {
  surveyId: string;
  questions: SavedSurveyQuestion[];
}) {
  const [done, setDone] = useState(false);
  const { pending, error: formError, run } = useServerAction();
  const schema = useMemo(() => publicSurveyFormSchema(questions), [questions]);
  const form = useForm<PublicSurveyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { answers: defaultAnswers(questions) },
  });

  function onSubmit(values: PublicSurveyFormValues) {
    run(
      () =>
        submitSurveyResponse({
          surveyId,
          answers: questions.map((question) => ({
            questionId: question.id,
            value: values.answers[question.id] ?? "",
          })),
        }),
      () => setDone(true),
    );
  }

  if (done) {
    return (
      <div className="flex flex-col gap-field">
        <h2 className="text-lg font-semibold leading-section">پاسخ شما ثبت شد</h2>
        <p className="text-sm leading-body text-muted-foreground">
          از وقتی که برای این پرسشنامه گذاشتید سپاسگزاریم.
        </p>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-field">
        {questions.map((question, index) => (
          <FormField
            key={question.id}
            control={form.control}
            name={`answers.${question.id}`}
            render={({ field }) => (
              <FormItem>
                <p className="text-sm font-medium leading-body text-foreground">
                  <span className="tabular-nums text-muted-foreground">{index + 1}. </span>
                  {question.prompt}
                </p>
                <FormControl>
                  {question.type === "TEXT" ? (
                    <Textarea
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                      disabled={pending}
                      placeholder="پاسخ خود را بنویسید"
                    />
                  ) : question.type === "SEMANTIC_DIFFERENTIAL" ? (
                    <SemanticField
                      question={question}
                      value={field.value}
                      disabled={pending}
                      onChange={field.onChange}
                    />
                  ) : (
                    <ChoiceField
                      question={question}
                      value={field.value}
                      disabled={pending}
                      onChange={field.onChange}
                    />
                  )}
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        {formError ? <p className="text-sm leading-body text-destructive">{formError}</p> : null}
        <Button type="submit" disabled={pending}>
          {pending ? "در حال ثبت…" : "ثبت پاسخ"}
        </Button>
      </form>
    </Form>
  );
}
