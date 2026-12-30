import Link from "next/link";
import { connection } from "next/server";

import { MicroEnvironmentEditor } from "@/components/micro/micro-environment-editor";
import { Card } from "@/components/ui/card";
import { getMicroEnvironmentForm } from "@/lib/actions/micro-actions";

export const maxDuration = 60;

export default async function EditMicroEnvironmentPage() {
  await connection();
  const { hasCompany, form } = await getMicroEnvironmentForm();

  if (!hasCompany) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold leading-title">ویرایش محیط خرد</h1>
        <p className="mt-2 text-sm leading-body text-muted-foreground">
          ابتدا محیط کلان را ذخیره کنید تا کشور، صنعت و مشخصات شرکت برای تحلیل خرد آماده شود.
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

  return (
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
  );
}
