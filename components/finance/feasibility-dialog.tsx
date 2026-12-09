"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, type Control } from "react-hook-form";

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
import { useServerAction } from "@/hooks/use-server-action";
import { createFeasibilityStudy } from "@/lib/actions/finance-actions";
import { feasibilityFormSchema, type FeasibilityFormInput } from "@/lib/finance-schema";

const emptyValues: FeasibilityFormInput = {
  title: "",
  description: "",
  fixedCosts: "",
  variableCostPerUnit: "",
  sellingPricePerUnit: "",
  expectedMonthlyUnits: "",
  initialInvestment: "",
};

function TextField({
  control,
  name,
  label,
  pending,
  numeric,
}: {
  control: Control<FeasibilityFormInput>;
  name: Exclude<keyof FeasibilityFormInput, "description">;
  label: string;
  pending: boolean;
  numeric?: "decimal" | "numeric";
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input inputMode={numeric} disabled={pending} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function FeasibilityDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { pending, error: formError, clearError, run } = useServerAction();
  const form = useForm<FeasibilityFormInput>({
    resolver: zodResolver(feasibilityFormSchema),
    defaultValues: emptyValues,
  });

  function onSubmit(values: FeasibilityFormInput) {
    run(
      () => createFeasibilityStudy(values),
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
        <Button type="button">طرح امکان‌سنجی جدید</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>طرح امکان‌سنجی جدید</DialogTitle>
          <DialogDescription>
            هزینه‌ها، قیمت فروش و پیش‌بینی ماهانه را وارد کنید تا نقطه سربه‌سر حساب شود.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-field">
            <TextField control={form.control} name="title" label="عنوان طرح یا محصول" pending={pending} />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>توضیح</FormLabel>
                  <FormControl>
                    <Textarea disabled={pending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <TextField
              control={form.control}
              name="fixedCosts"
              label="هزینه‌های ثابت ماهانه"
              pending={pending}
              numeric="decimal"
            />
            <TextField
              control={form.control}
              name="variableCostPerUnit"
              label="هزینه متغیر هر واحد"
              pending={pending}
              numeric="decimal"
            />
            <TextField
              control={form.control}
              name="sellingPricePerUnit"
              label="قیمت فروش هر واحد"
              pending={pending}
              numeric="decimal"
            />
            <TextField
              control={form.control}
              name="expectedMonthlyUnits"
              label="پیش‌بینی فروش ماهانه"
              pending={pending}
              numeric="numeric"
            />
            <TextField
              control={form.control}
              name="initialInvestment"
              label="سرمایه‌گذاری اولیه"
              pending={pending}
              numeric="decimal"
            />
            {formError ? <p className="text-sm leading-body text-destructive">{formError}</p> : null}
            <Button type="submit" disabled={pending}>
              {pending ? "در حال ذخیره…" : "ذخیره طرح"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
