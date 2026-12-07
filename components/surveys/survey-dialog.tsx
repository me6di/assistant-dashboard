"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { useServerAction } from "@/hooks/use-server-action";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createSurvey } from "@/lib/actions/survey-actions";
import { surveyFormSchema, type SurveyFormInput } from "@/lib/survey-schema";

const emptyValues: SurveyFormInput = {
  title: "",
  description: "",
};

export function SurveyDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { pending, error: formError, clearError, run } = useServerAction();
  const form = useForm<SurveyFormInput>({
    resolver: zodResolver(surveyFormSchema),
    defaultValues: emptyValues,
  });

  function onSubmit(values: SurveyFormInput) {
    run(
      () => createSurvey(values),
      () => {
        form.reset(emptyValues);
        setOpen(false);
        router.refresh();
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          clearError();
          form.reset(emptyValues);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button">ایجاد پرسشنامه جدید</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>پرسشنامه جدید</DialogTitle>
          <DialogDescription>
            عنوان و توضیحات را وارد کنید. سوال‌ها را بعداً در فرم‌ساز اضافه می‌کنید.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-field">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>عنوان</FormLabel>
                  <FormControl>
                    <Input placeholder="مثلاً رضایت مشتری از محصول" disabled={pending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>توضیحات</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="هدف این نظرسنجی چیست؟"
                      disabled={pending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {formError ? <p className="text-sm leading-body text-destructive">{formError}</p> : null}
            <Button type="submit" disabled={pending}>
              {pending ? "در حال ذخیره…" : "ذخیره پرسشنامه"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
