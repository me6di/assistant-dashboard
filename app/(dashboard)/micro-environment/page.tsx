import Link from "next/link";
import { connection } from "next/server";

import { ViewEditSwitch } from "@/components/dashboard/view-edit-switch";
import { MicroEnvironmentEditor } from "@/components/micro/micro-environment-editor";
import { MicroEnvironmentView } from "@/components/micro/micro-environment-view";
import { Card } from "@/components/ui/card";
import { getMicroEnvironment, getMicroEnvironmentForm } from "@/lib/actions/micro-actions";
import { formatUtcTimestamp } from "@/lib/dates";
import { hasFilledMicroData } from "@/lib/micro-framework";
import { isEditMode } from "@/lib/view-mode";

export const maxDuration = 60;

export default async function MicroEnvironmentPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  await connection();
  const [{ mode }, view] = await Promise.all([searchParams, getMicroEnvironment()]);
  const editing = isEditMode(mode);

  if (!view) {
    return (
      <div className="flex flex-col gap-section">
        <ViewEditSwitch
          viewHref="/micro-environment"
          editHref="/micro-environment?mode=edit"
          mode={editing ? "edit" : "view"}
        />
        <Card>
          <h1 className="text-2xl font-semibold leading-title">محیط خرد</h1>
          <p className="mt-2 text-sm leading-body text-muted-foreground">
            ابتدا محیط کلان را ذخیره کنید تا بتوانید سوالات، شاخص‌ها و مدل‌های محیط خرد را ثبت کنید.
          </p>
          <Link
            href="/profile?mode=edit"
            className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-primary/90"
          >
            رفتن به ویرایش محیط کلان
          </Link>
        </Card>
      </div>
    );
  }

  if (editing) {
    const { form } = await getMicroEnvironmentForm();
    return (
      <div className="flex flex-col gap-section">
        <ViewEditSwitch
          viewHref="/micro-environment"
          editHref="/micro-environment?mode=edit"
          mode="edit"
        />
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-section">
          <div>
            <h1 className="text-2xl font-semibold leading-title">ویرایش محیط خرد</h1>
            <p className="mt-1 text-sm leading-body text-muted-foreground">
              سه تب: سوالات کلیدی، شاخص‌های محیط خرد، و مدل‌های تحلیلی کاربردی. فقط موارد انتخاب‌شده ذخیره
              می‌شوند.
            </p>
          </div>
          <Card>
            <MicroEnvironmentEditor initialForm={form} />
          </Card>
        </div>
      </div>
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
      <div className="flex flex-col gap-section">
        <ViewEditSwitch
          viewHref="/micro-environment"
          editHref="/micro-environment?mode=edit"
          mode="view"
        />
        <Card>
          <h1 className="text-2xl font-semibold leading-title">محیط خرد</h1>
          <p className="mt-2 text-sm leading-body text-muted-foreground">
            هنوز سوال، شاخص یا مدل محیط خرد ثبت نشده است. از فرم ویرایش، موارد لازم را انتخاب و تکمیل کنید.
          </p>
          <Link
            href="/micro-environment?mode=edit"
            className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-primary/90"
          >
            رفتن به ویرایش محیط خرد
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <ViewEditSwitch
        viewHref="/micro-environment"
        editHref="/micro-environment?mode=edit"
        mode="view"
      />
      <div>
        <h1 className="text-2xl font-semibold leading-title">محیط خرد</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          {view.name || "کسب‌وکار بدون نام"}
          {view.industry ? ` · ${view.industry}` : ""}
          {view.createdAt ? ` · ثبت ${formatUtcTimestamp(view.createdAt)}` : ""}
        </p>
      </div>
      <MicroEnvironmentView
        stored={view.structuredData}
        fallbackIndustry={view.industry}
        fallbackMix={view.mix}
      />
    </div>
  );
}
