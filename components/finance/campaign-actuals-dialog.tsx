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
import { useServerAction } from "@/hooks/use-server-action";
import { updateCampaignActuals } from "@/lib/actions/finance-actions";
import { countToInput, moneyToInput } from "@/lib/finance-format";
import { campaignActualsSchema, type CampaignActualsInput, type CampaignFinanceRow } from "@/lib/finance-schema";

function valuesFromRow(row: CampaignFinanceRow): CampaignActualsInput {
  return {
    campaignId: row.id,
    actualSpend: moneyToInput(row.actualSpend),
    actualRevenue: moneyToInput(row.actualRevenue),
    leadsCount: countToInput(row.leadsCount),
    conversionsCount: countToInput(row.conversionsCount),
  };
}

function NumberField({
  control,
  name,
  label,
  pending,
}: {
  control: Control<CampaignActualsInput>;
  name: "actualSpend" | "actualRevenue" | "leadsCount" | "conversionsCount";
  label: string;
  pending: boolean;
}) {
  const decimal = name === "actualSpend" || name === "actualRevenue";
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input
              inputMode={decimal ? "decimal" : "numeric"}
              disabled={pending}
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export function CampaignActualsDialog({ row }: { row: CampaignFinanceRow }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { pending, error: formError, clearError, run } = useServerAction();
  const form = useForm<CampaignActualsInput>({
    resolver: zodResolver(campaignActualsSchema),
    defaultValues: valuesFromRow(row),
  });

  function onSubmit(values: CampaignActualsInput) {
    run(
      () => updateCampaignActuals(values),
      () => {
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
        clearError();
        form.reset(valuesFromRow(row));
      }}
    >
      <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
        ثبت عملکرد
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>ثبت عملکرد</DialogTitle>
          <DialogDescription>هزینه، درآمد، لید و تبدیل واقعی «{row.name}» را وارد کنید.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-field">
            <NumberField control={form.control} name="actualSpend" label="هزینه واقعی" pending={pending} />
            <NumberField control={form.control} name="actualRevenue" label="درآمد واقعی" pending={pending} />
            <NumberField control={form.control} name="leadsCount" label="تعداد لید" pending={pending} />
            <NumberField control={form.control} name="conversionsCount" label="تعداد تبدیل" pending={pending} />
            {formError ? <p className="text-sm leading-body text-destructive">{formError}</p> : null}
            <Button type="submit" disabled={pending}>
              {pending ? "در حال ذخیره…" : "ذخیره عملکرد"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
