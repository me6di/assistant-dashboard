"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";

import { useServerAction } from "@/hooks/use-server-action";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createSurveyQuestion } from "@/lib/actions/survey-actions";
import {
  surveyQuestionFormSchema,
  surveyQuestionTypeLabels,
  surveyQuestionTypes,
  type SavedSurveyQuestion,
  type SurveyQuestionFormInput,
} from "@/lib/survey-schema";

const emptyValues: SurveyQuestionFormInput = {
  prompt: "",
  type: "TEXT",
  optionsText: "",
};

export function QuestionBuilder({
  surveyId,
  questions,
}: {
  surveyId: string;
  questions: SavedSurveyQuestion[];
}) {
  const router = useRouter();
  const { pending, error: formError, run } = useServerAction();
  const form = useForm<SurveyQuestionFormInput>({
    resolver: zodResolver(surveyQuestionFormSchema),
    defaultValues: emptyValues,
  });
  const selectedType = useWatch({ control: form.control, name: "type" });

  function onSubmit(values: SurveyQuestionFormInput) {
    run(
      () => createSurveyQuestion(surveyId, values),
      () => {
        form.reset(emptyValues);
        router.refresh();
      },
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <h2 className="text-base font-semibold">سوال جدید</h2>
        <p className="mt-1 text-sm text-zinc-500">نوع سوال را انتخاب کنید و آن را به پرسشنامه اضافه کنید.</p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="mt-4 flex flex-col gap-4">
            <FormField
              control={form.control}
              name="prompt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>متن سوال</FormLabel>
                  <FormControl>
                    <Input placeholder="مثلاً محصول را چگونه ارزیابی می‌کنید؟" disabled={pending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نوع سوال</FormLabel>
                  <FormControl>
                    <Select disabled={pending} {...field}>
                      {surveyQuestionTypes.map((type) => (
                        <option key={type} value={type}>
                          {surveyQuestionTypeLabels[type]}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {selectedType !== "TEXT" ? (
              <FormField
                control={form.control}
                name="optionsText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>گزینه‌ها</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="هر گزینه را در یک خط بنویسید"
                        disabled={pending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}
            {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
            <Button type="submit" disabled={pending}>
              {pending ? "در حال افزودن…" : "افزودن سوال"}
            </Button>
          </form>
        </Form>
      </Card>

      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">سوال‌های پرسشنامه</h2>
        {questions.length === 0 ? (
          <p className="text-sm text-zinc-500">هنوز سوالی اضافه نشده است.</p>
        ) : (
          questions.map((question) => (
            <Card key={question.id}>
              <p className="text-xs text-zinc-500">سوال {question.order}</p>
              <p className="mt-1 font-medium">{question.prompt}</p>
              <p className="mt-1 text-sm text-zinc-500">{surveyQuestionTypeLabels[question.type]}</p>
              {question.options.length ? (
                <ul className="mt-2 list-disc ps-5 text-sm text-zinc-600 dark:text-zinc-400">
                  {question.options.map((option) => (
                    <li key={option}>{option}</li>
                  ))}
                </ul>
              ) : null}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
