"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm, type FieldPath } from "react-hook-form";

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
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { saveCompanyProfile } from "@/lib/actions/profile-actions";
import {
  companyProfileSchema,
  profileToForm,
  type BusinessProfile,
  type CompanyProfileInput,
} from "@/lib/profile-schema";

const steps = ["macro", "meso", "micro"] as const;
type Step = (typeof steps)[number];

const macroFields = [
  "name",
  "industry",
  "political",
  "economic",
  "social",
  "technological",
  "environmental",
  "legal",
] as const satisfies readonly FieldPath<CompanyProfileInput>[];

const mesoFields = [
  "rivalry",
  "newEntrantsThreat",
  "substitutesThreat",
  "buyerPower",
  "supplierPower",
] as const satisfies readonly FieldPath<CompanyProfileInput>[];

const microFields = [
  "product",
  "price",
  "place",
  "promotion",
  "people",
  "process",
  "physicalEvidence",
] as const satisfies readonly FieldPath<CompanyProfileInput>[];

const fieldsByStep: Record<Step, readonly FieldPath<CompanyProfileInput>[]> = {
  macro: macroFields,
  meso: mesoFields,
  micro: microFields,
};

const pestelFields: {
  name: (typeof macroFields)[number];
  label: string;
  hint: string;
}[] = [
  { name: "political", label: "سیاسی", hint: "قوانین، سیاست‌های دولت و ثبات سیاسی" },
  { name: "economic", label: "اقتصادی", hint: "تورم، نرخ ارز، قدرت خرید و رکود یا رونق" },
  { name: "social", label: "اجتماعی", hint: "سبک زندگی، جمعیت‌شناسی و ارزش‌های فرهنگی" },
  { name: "technological", label: "فناوری", hint: "ابزارها، اتوماسیون و زیرساخت دیجیتال" },
  { name: "environmental", label: "زیست‌محیطی", hint: "اقلیم، پایداری و محدودیت‌های زیست‌محیطی" },
  { name: "legal", label: "قانونی", hint: "مجوزها، مالیات، حریم داده و مقررات صنعت" },
];

const porterFields: {
  name: (typeof mesoFields)[number];
  label: string;
  hint: string;
}[] = [
  { name: "rivalry", label: "رقابت موجود", hint: "تعداد رقبا، شدت قیمت‌گذاری و تمایز" },
  { name: "newEntrantsThreat", label: "تهدید تازه‌واردها", hint: "موانع ورود، سرمایه و مجوزهای لازم" },
  { name: "substitutesThreat", label: "تهدید جایگزین‌ها", hint: "روش‌هایی که نیاز را جور دیگر رفع می‌کنند" },
  { name: "buyerPower", label: "قدرت خریداران", hint: "حساسیت به قیمت، تمرکز مشتری و هزینه تعویض" },
  { name: "supplierPower", label: "قدرت تأمین‌کنندگان", hint: "وابستگی به تأمین‌کننده و امکان جایگزینی" },
];

const mixFields: {
  name: (typeof microFields)[number];
  label: string;
  group: "4P" | "7P";
}[] = [
  { name: "product", label: "محصول", group: "4P" },
  { name: "price", label: "قیمت", group: "4P" },
  { name: "place", label: "مکان / توزیع", group: "4P" },
  { name: "promotion", label: "ترویج", group: "4P" },
  { name: "people", label: "افراد", group: "7P" },
  { name: "process", label: "فرآیند", group: "7P" },
  { name: "physicalEvidence", label: "شواهد فیزیکی", group: "7P" },
];

export function ProfileWizard({ profile }: { profile: BusinessProfile | null }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("macro");
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useForm<CompanyProfileInput>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: profileToForm(profile),
  });

  const stepIndex = steps.indexOf(step);

  async function goTo(next: Step) {
    const nextIndex = steps.indexOf(next);
    if (nextIndex > stepIndex) {
      const valid = await form.trigger([...fieldsByStep[step]]);
      if (!valid) return;
    }
    setStep(next);
  }

  async function goNext() {
    const following = steps[stepIndex + 1];
    if (!following) return;
    const valid = await form.trigger([...fieldsByStep[step]]);
    if (valid) setStep(following);
  }

  function onInvalid(errors: Partial<Record<keyof CompanyProfileInput, unknown>>) {
    const firstInvalid = steps.find((item) => fieldsByStep[item].some((field) => errors[field]));
    if (firstInvalid) setStep(firstInvalid);
  }

  function onSubmit(values: CompanyProfileInput) {
    setFormError(null);
    startTransition(async () => {
      const result = await saveCompanyProfile(values);
      if (!result.ok) {
        setFormError(result.message);
        return;
      }
      router.push("/profile");
    });
  }

  return (
    <Form {...form}>
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (step !== "micro") {
            void goNext();
            return;
          }
          void form.handleSubmit(onSubmit, onInvalid)();
        }}
      >
        <Tabs value={step} onValueChange={(value) => void goTo(value as Step)}>
          <TabsList>
            <TabsTrigger value="macro">کلان · PESTEL</TabsTrigger>
            <TabsTrigger value="meso">میانی · پورتر</TabsTrigger>
            <TabsTrigger value="micro">خرد · ۴پی / ۷پی</TabsTrigger>
          </TabsList>

          <TabsContent value="macro" className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>نام کسب‌وکار</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="industry"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>صنعت</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {pestelFields.map((item) => (
              <FormField
                key={item.name}
                control={form.control}
                name={item.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{item.label}</FormLabel>
                    <FormDescription>{item.hint}</FormDescription>
                    <FormControl>
                      <Textarea rows={3} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </TabsContent>

          <TabsContent value="meso" className="flex flex-col gap-6">
            <p className="text-xs text-muted-foreground">هر نیرو را از ۱ (ضعیف) تا ۵ (شدید) امتیاز بدهید.</p>
            {porterFields.map((item) => (
              <FormField
                key={item.name}
                control={form.control}
                name={item.name}
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between gap-3">
                      <FormLabel>{item.label}</FormLabel>
                      <span className="text-sm font-medium tabular-nums">
                        {Number(field.value).toLocaleString("fa-IR")} از ۵
                      </span>
                    </div>
                    <FormDescription>{item.hint}</FormDescription>
                    <FormControl>
                      <Slider
                        min={1}
                        max={5}
                        step={1}
                        value={[field.value]}
                        onValueChange={(values) => field.onChange(values[0] ?? 1)}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </TabsContent>

          <TabsContent value="micro" className="flex flex-col gap-6">
            {(["4P", "7P"] as const).map((group) => (
              <fieldset key={group} className="flex flex-col gap-4">
                <legend className="text-sm font-semibold text-muted-foreground">
                  {group === "4P" ? "آمیخته بازاریابی ۴پی" : "سه پی تکمیلی (۷پی)"}
                </legend>
                {mixFields
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <FormField
                      key={item.name}
                      control={form.control}
                      name={item.name}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{item.label}</FormLabel>
                          <FormControl>
                            <Textarea rows={3} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
              </fieldset>
            ))}
          </TabsContent>
        </Tabs>

        {formError ? <p className="text-sm text-destructive">{formError}</p> : null}

        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="secondary"
            disabled={pending || stepIndex === 0}
            onClick={() => setStep(steps[stepIndex - 1] ?? "macro")}
          >
            بازگشت
          </Button>
          {step === "micro" ? (
            <Button type="submit" disabled={pending}>
              {pending ? "در حال ذخیره…" : "ذخیره پروفایل"}
            </Button>
          ) : (
            <Button type="submit" disabled={pending}>
              ادامه
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
