import Link from "next/link";
import { connection } from "next/server";

import { MicroEnvironmentView } from "@/components/micro/micro-environment-view";
import { Card } from "@/components/ui/card";
import { getMicroEnvironment } from "@/lib/actions/micro-actions";
import { formatUtcTimestamp } from "@/lib/dates";
import { hasFilledMicroData } from "@/lib/micro-framework";

export default async function MicroEnvironmentPage() {
  await connection();
  const view = await getMicroEnvironment();

  if (!view) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold leading-title">محیط خرد</h1>
        <p className="mt-2 text-sm leading-body text-muted-foreground">
          ابتدا محیط کلان را ذخیره کنید تا بتوانید سوالات، شاخص‌ها و مدل‌های محیط خرد را ثبت کنید.
        </p>
        <Link
          href="/profile/edit"
          className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-primary/90"
        >
          رفتن به ویرایش محیط کلان
        </Link>
      </Card>
    );
  }

  const filled =
    hasFilledMicroData(view.structuredData) ||
    Boolean(
      view.mix &&
        Object.values(view.mix).some((value) => value.trim().length > 0),
    );

  if (!filled) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold leading-title">محیط خرد</h1>
        <p className="mt-2 text-sm leading-body text-muted-foreground">
          هنوز سوال، شاخص یا مدل محیط خرد ثبت نشده است. از فرم ویرایش، موارد لازم را انتخاب و تکمیل کنید.
        </p>
        <Link
          href="/micro-environment/edit"
          className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-primary/90"
        >
          رفتن به ویرایش محیط خرد
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold leading-title">محیط خرد</h1>
          <p className="mt-1 text-sm leading-body text-muted-foreground">
            {view.name || "کسب‌وکار بدون نام"}
            {view.industry ? ` · ${view.industry}` : ""}
            {view.createdAt ? ` · ثبت ${formatUtcTimestamp(view.createdAt)}` : ""}
          </p>
        </div>
        <Link
          href="/micro-environment/edit"
          className="inline-flex h-(--control-height) items-center rounded-md bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-secondary/80"
        >
          ویرایش محیط خرد
        </Link>
      </div>
      <MicroEnvironmentView
        stored={view.structuredData}
        fallbackIndustry={view.industry}
        fallbackMix={view.mix}
      />
    </div>
  );
}
