import Link from "next/link";
import { connection } from "next/server";

import { ViewEditSwitch } from "@/components/dashboard/view-edit-switch";
import { StrategyEditor } from "@/components/strategy/strategy-editor";
import { StrategyView } from "@/components/strategy/strategy-view";
import { Card } from "@/components/ui/card";
import { getStrategyPageData } from "@/lib/actions/strategy-actions";
import { formatUtcTimestamp } from "@/lib/dates";
import { hasFilledStrategyData } from "@/lib/strategy-module-framework";
import { isEditMode } from "@/lib/view-mode";

export const maxDuration = 60;

export default async function StrategyPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  await connection();
  const [{ mode }, data] = await Promise.all([searchParams, getStrategyPageData()]);
  const editing = isEditMode(mode);

  if (!data.hasCompany) {
    return (
      <div className="flex flex-col gap-section">
        <ViewEditSwitch viewHref="/strategy" editHref="/strategy?mode=edit" mode={editing ? "edit" : "view"} />
        <Card>
          <h1 className="text-2xl font-semibold leading-title">استراتژی</h1>
          <p className="mt-2 text-sm leading-body text-muted-foreground">
            ابتدا محیط کلان را ذخیره کنید تا تدوین استراتژی بر اساس واقعیت همان کسب‌وکار ممکن شود.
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

  return (
    <div className="flex flex-col gap-section">
      <ViewEditSwitch viewHref="/strategy" editHref="/strategy?mode=edit" mode={editing ? "edit" : "view"} />
      {editing ? (
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-section">
          <div>
            <h1 className="text-2xl font-semibold leading-title">ویرایش و تدوین استراتژی</h1>
            <p className="mt-1 text-sm leading-body text-muted-foreground">
              سه زیرتب مبانی و STP، رقابت و ماتریس‌ها، و جنگل استراتژی مینتزبرگ. فقط ابزارها و مکاتب انتخاب‌شده ذخیره می‌شوند.
            </p>
          </div>
          <StrategyEditor initialForm={data.form} />
        </div>
      ) : (
        <>
          <div>
            <h1 className="text-2xl font-semibold leading-title">نمای گزارش استراتژی</h1>
            <p className="mt-1 text-sm leading-body text-muted-foreground">
              {data.name || "کسب‌وکار بدون نام"}
              {data.industry ? ` · ${data.industry}` : ""}
              {data.updatedAt ? ` · به‌روزرسانی ${formatUtcTimestamp(data.updatedAt)}` : ""}
            </p>
          </div>
          {hasFilledStrategyData(data.stored) ? (
            <StrategyView stored={data.stored} />
          ) : (
            <Card>
              <p className="text-sm leading-body text-muted-foreground">
                هنوز استراتژی ساخت‌یافته ذخیره نشده است. از حالت ویرایش، ابزارها را انتخاب و تکمیل کنید.
              </p>
              <Link
                href="/strategy?mode=edit"
                className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-primary/90"
              >
                شروع تدوین استراتژی
              </Link>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
