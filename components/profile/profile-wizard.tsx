"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch, type FieldPath, type UseFormReturn } from "react-hook-form";

import { useServerAction } from "@/hooks/use-server-action";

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { saveCompanyProfile } from "@/lib/actions/profile-actions";
import {
  companyProfileSchema,
  profileToForm,
  type BusinessProfile,
  type CompanyProfileInput,
} from "@/lib/profile-schema";
import {
  pestelDimensions,
  pestelDirectionLabels,
  pestelDirections,
  pestelScoreLabels,
  porterForces,
  porterScoreLabels,
  readPestelFormIndicator,
  readPorterFormIndicator,
  type PestelDimensionKey,
  type PestelDirection,
  type PestelIndicatorForm,
  type PorterForceKey,
  type PorterIndicatorForm,
} from "@/lib/strategy-frameworks";
import { cn } from "@/lib/utils";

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
  "pestelIndicators",
] as const satisfies readonly FieldPath<CompanyProfileInput>[];

const mesoFields = [
  "porterIndicators",
  "porterSummaries",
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

function ScoreButtons({
  value,
  labels,
  onChange,
}: {
  value: number;
  labels: Record<1 | 2 | 3 | 4 | 5, string>;
  onChange: (score: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {([1, 2, 3, 4, 5] as const).map((score) => {
        const selected = value === score;
        return (
          <button
            key={score}
            type="button"
            aria-pressed={selected}
            title={labels[score]}
            onClick={() => onChange(selected ? 0 : score)}
            className={cn(
              "inline-flex h-(--control-height) min-w-10 items-center justify-center rounded-md px-3 text-sm font-semibold tabular-nums transition-colors duration-(--duration-fast) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
            )}
          >
            {score.toLocaleString("fa-IR")}
          </button>
        );
      })}
    </div>
  );
}

function DirectionButtons({
  value,
  onChange,
}: {
  value: string;
  onChange: (direction: PestelDirection) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {pestelDirections.map((direction) => {
        const selected = value === direction;
        const tone =
          direction === "opportunity"
            ? selected
              ? "bg-success-soft text-success"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
            : direction === "threat"
              ? selected
                ? "bg-destructive-soft text-destructive"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
              : selected
                ? "bg-secondary text-secondary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80";
        return (
          <button
            key={direction}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(direction)}
            className={cn(
              "inline-flex h-(--control-height) items-center rounded-full px-3 text-xs font-medium transition-colors duration-(--duration-fast) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              tone,
            )}
          >
            {pestelDirectionLabels[direction]}
          </button>
        );
      })}
    </div>
  );
}

function updatePestelIndicator(
  form: UseFormReturn<CompanyProfileInput>,
  dimension: PestelDimensionKey,
  key: string,
  patch: Partial<PestelIndicatorForm>,
) {
  const current = form.getValues("pestelIndicators");
  const item = readPestelFormIndicator(current, dimension, key);
  form.setValue(
    "pestelIndicators",
    {
      ...current,
      [dimension]: {
        ...current[dimension],
        [key]: { ...item, ...patch },
      },
    } as CompanyProfileInput["pestelIndicators"],
    { shouldDirty: true, shouldValidate: true },
  );
}

function updatePorterIndicator(
  form: UseFormReturn<CompanyProfileInput>,
  force: PorterForceKey,
  key: string,
  patch: Partial<PorterIndicatorForm>,
) {
  const current = form.getValues("porterIndicators");
  const item = readPorterFormIndicator(current, force, key);
  form.setValue(
    "porterIndicators",
    {
      ...current,
      [force]: {
        ...current[force],
        [key]: { ...item, ...patch },
      },
    } as CompanyProfileInput["porterIndicators"],
    { shouldDirty: true, shouldValidate: true },
  );
}

export function ProfileWizard({ profile }: { profile: BusinessProfile | null }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>("macro");
  const { pending, error: formError, run } = useServerAction();
  const form = useForm<CompanyProfileInput>({
    resolver: zodResolver(companyProfileSchema),
    defaultValues: profileToForm(profile),
  });
  const pestelIndicators = useWatch({ control: form.control, name: "pestelIndicators" });
  const porterIndicators = useWatch({ control: form.control, name: "porterIndicators" });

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
    if (
      errors.name ||
      errors.industry ||
      errors.political ||
      errors.economic ||
      errors.social ||
      errors.technological ||
      errors.environmental ||
      errors.legal ||
      errors.pestelIndicators
    ) {
      setStep("macro");
      return;
    }
    if (errors.porterIndicators || errors.porterSummaries) {
      setStep("meso");
      return;
    }
    setStep("micro");
  }

  function onSubmit(values: CompanyProfileInput) {
    run(
      () => saveCompanyProfile(values),
      () => {
        router.push("/profile");
      },
    );
  }

  return (
    <Form {...form}>
      <form
        className="flex flex-col gap-section"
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

          <TabsContent value="macro" className="flex flex-col gap-field">
            <div className="grid gap-field sm:grid-cols-2">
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
            <p className="text-xs font-medium leading-label text-muted-foreground">
              هر شاخص را از ۱ (اثر ناچیز) تا ۵ (اثر بسیار زیاد) امتیاز دهید و جهت اثر را مشخص کنید.
              جمع‌بندی هر بُعد اختیاری است.
            </p>
            {pestelDimensions.map((dimension, index) => (
              <details
                key={dimension.key}
                className="rounded-lg border border-border bg-background p-card"
                open={index === 0}
              >
                <summary className="cursor-pointer text-base font-semibold leading-section">
                  {dimension.title}
                </summary>
                <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
                  {dimension.hint}
                </p>
                <div className="mt-field flex flex-col gap-field">
                  {dimension.indicators.map((indicator) => {
                    const item = readPestelFormIndicator(
                      pestelIndicators,
                      dimension.key,
                      indicator.key,
                    );
                    const directionError = (
                      form.formState.errors.pestelIndicators?.[dimension.key] as
                        | Record<string, { direction?: { message?: string } } | undefined>
                        | undefined
                    )?.[indicator.key]?.direction?.message;
                    return (
                      <div key={indicator.key} className="flex flex-col gap-2 rounded-md border border-border p-3">
                        <div>
                          <p className="text-sm font-medium leading-label">{indicator.title}</p>
                          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                            {indicator.hint}
                          </p>
                        </div>
                        <ScoreButtons
                          value={item.score}
                          labels={pestelScoreLabels}
                          onChange={(score) =>
                            updatePestelIndicator(form, dimension.key, indicator.key, { score })
                          }
                        />
                        {item.score > 0 ? (
                          <p className="text-xs font-medium leading-label text-muted-foreground">
                            {pestelScoreLabels[item.score as 1 | 2 | 3 | 4 | 5]}
                          </p>
                        ) : null}
                        <div>
                          <p className="text-sm font-medium leading-label">جهت اثر</p>
                          <div className="mt-2">
                            <DirectionButtons
                              value={item.direction}
                              onChange={(direction) =>
                                updatePestelIndicator(form, dimension.key, indicator.key, {
                                  direction,
                                })
                              }
                            />
                          </div>
                          {directionError ? (
                            <p className="mt-1 text-sm text-destructive">{directionError}</p>
                          ) : null}
                        </div>
                        <div>
                          <p className="text-sm font-medium leading-label">یادداشت اختیاری</p>
                          <Textarea
                            className="mt-2"
                            rows={2}
                            value={item.note}
                            onChange={(event) =>
                              updatePestelIndicator(form, dimension.key, indicator.key, {
                                note: event.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                  <FormField
                    control={form.control}
                    name={dimension.key}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>جمع‌بندی {dimension.title}</FormLabel>
                        <FormDescription>توضیح تکمیلی اختیاری برای این بُعد</FormDescription>
                        <FormControl>
                          <Textarea
                            rows={3}
                            name={field.name}
                            ref={field.ref}
                            onBlur={field.onBlur}
                            value={typeof field.value === "string" ? field.value : ""}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </details>
            ))}
          </TabsContent>

          <TabsContent value="meso" className="flex flex-col gap-field">
            <p className="text-xs font-medium leading-label text-muted-foreground">
              هر شاخص را از ۱ (فشار خیلی کم) تا ۵ (فشار خیلی زیاد) امتیاز دهید. جمع‌بندی هر نیرو اختیاری است.
            </p>
            {porterForces.map((force, index) => (
              <details
                key={force.key}
                className="rounded-lg border border-border bg-background p-card"
                open={index === 0}
              >
                <summary className="cursor-pointer text-base font-semibold leading-section">
                  {force.title}
                </summary>
                <p className="mt-2 text-xs font-medium leading-label text-muted-foreground">
                  {force.hint}
                </p>
                <div className="mt-field flex flex-col gap-field">
                  {force.indicators.map((indicator) => {
                    const item = readPorterFormIndicator(
                      porterIndicators,
                      force.key,
                      indicator.key,
                    );
                    return (
                      <div key={indicator.key} className="flex flex-col gap-2 rounded-md border border-border p-3">
                        <div>
                          <p className="text-sm font-medium leading-label">{indicator.title}</p>
                          <p className="mt-1 text-xs font-medium leading-label text-muted-foreground">
                            {indicator.hint}
                          </p>
                        </div>
                        <ScoreButtons
                          value={item.score}
                          labels={porterScoreLabels}
                          onChange={(score) =>
                            updatePorterIndicator(form, force.key, indicator.key, { score })
                          }
                        />
                        {item.score > 0 ? (
                          <p className="text-xs font-medium leading-label text-muted-foreground">
                            {porterScoreLabels[item.score as 1 | 2 | 3 | 4 | 5]}
                          </p>
                        ) : null}
                        <div>
                          <p className="text-sm font-medium leading-label">یادداشت اختیاری</p>
                          <Textarea
                            className="mt-2"
                            rows={2}
                            value={item.note}
                            onChange={(event) =>
                              updatePorterIndicator(form, force.key, indicator.key, {
                                note: event.target.value,
                              })
                            }
                          />
                        </div>
                      </div>
                    );
                  })}
                  <FormField
                    control={form.control}
                    name={`porterSummaries.${force.key as PorterForceKey}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>جمع‌بندی {force.title}</FormLabel>
                        <FormDescription>توضیح تکمیلی اختیاری برای این نیرو</FormDescription>
                        <FormControl>
                          <Textarea rows={3} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </details>
            ))}
          </TabsContent>

          <TabsContent value="micro" className="flex flex-col gap-section">
            {(["4P", "7P"] as const).map((group) => (
              <fieldset key={group} className="flex flex-col gap-field">
                <legend className="text-sm font-semibold leading-section text-muted-foreground">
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
