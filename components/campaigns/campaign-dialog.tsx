"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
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
import { Select } from "@/components/ui/select";
import { createCampaign } from "@/lib/actions/campaign-actions";
import {
  campaignFormSchema,
  campaignStatusLabels,
  creatableCampaignStatuses,
  promotionalToolOptions,
  type CampaignFormInput,
} from "@/lib/campaign-schema";

const emptyValues: CampaignFormInput = {
  name: "",
  targetAudience: "",
  budget: "",
  startDate: "",
  endDate: "",
  status: "DRAFT",
  promotionalTools: [],
};

export function CampaignDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<CampaignFormInput>({
    resolver: zodResolver(campaignFormSchema),
    defaultValues: emptyValues,
  });

  function onSubmit(values: CampaignFormInput) {
    setFormError(null);
    startTransition(async () => {
      const result = await createCampaign(values);
      if (!result.ok) {
        setFormError(result.message);
        return;
      }
      form.reset(emptyValues);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setFormError(null);
          form.reset(emptyValues);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button">کمپین جدید</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>کمپین جدید</DialogTitle>
          <DialogDescription>اطلاعات کمپین را وارد کنید تا در پایگاه داده ذخیره شود.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>نام کمپین</FormLabel>
                  <FormControl>
                    <Input placeholder="مثلاً کمپین نوروزی" disabled={pending} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="targetAudience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>مخاطب هدف</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="مثلاً مدیران فروش شرکت‌های کوچک"
                      disabled={pending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="budget"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>بودجه</FormLabel>
                  <FormControl>
                    <Input
                      inputMode="decimal"
                      placeholder="مثلاً 15000000"
                      disabled={pending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>تاریخ شروع</FormLabel>
                    <FormControl>
                      <DatePicker
                        value={field.value}
                        onChange={field.onChange}
                        disabled={pending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>تاریخ پایان</FormLabel>
                    <FormControl>
                      <DatePicker
                        value={field.value}
                        onChange={field.onChange}
                        disabled={pending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>وضعیت</FormLabel>
                  <FormControl>
                    <Select disabled={pending} {...field}>
                      {creatableCampaignStatuses.map((status) => (
                        <option key={status} value={status}>
                          {campaignStatusLabels[status]}
                        </option>
                      ))}
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="promotionalTools"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ابزارهای ترویج</FormLabel>
                  <div className="grid grid-cols-2 gap-2">
                    {promotionalToolOptions.map((tool) => {
                      const checked = field.value.includes(tool);
                      return (
                        <label key={tool} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            className="size-4 accent-foreground"
                            checked={checked}
                            disabled={pending}
                            onChange={(event) => {
                              field.onChange(
                                event.target.checked
                                  ? [...field.value, tool]
                                  : field.value.filter((item) => item !== tool),
                              );
                            }}
                          />
                          {tool}
                        </label>
                      );
                    })}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            {formError ? <p className="text-sm text-red-600">{formError}</p> : null}
            <Button type="submit" disabled={pending}>
              {pending ? "در حال ذخیره…" : "ذخیره کمپین"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
