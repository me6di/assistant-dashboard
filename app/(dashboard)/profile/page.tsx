import Link from "next/link";
import { Suspense } from "react";

import { Card } from "@/components/ui/card";
import { getBusinessProfile, type BusinessProfile } from "@/lib/actions/profile-actions";

function scoreLabel(value: number | undefined) {
  if (value == null) return "";
  return `${value.toLocaleString("fa-IR")} از ۵`;
}

function Section({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string }[];
}) {
  const filled = rows.some((row) => row.value.trim().length > 0);
  return (
    <Card>
      <h2 className="text-base font-semibold">{title}</h2>
      {filled ? (
        <dl className="mt-4 flex flex-col gap-3">
          {rows.map((row) => (
            <div key={row.label}>
              <dt className="text-xs text-zinc-500">{row.label}</dt>
              <dd className="mt-1 text-sm whitespace-pre-wrap">
                {row.value.trim() || "—"}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-3 text-sm text-zinc-500">هنوز تکمیل نشده است.</p>
      )}
    </Card>
  );
}

function ProfileView({ profile }: { profile: BusinessProfile | null }) {
  if (!profile) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold">پروفایل کسب‌وکار</h1>
        <p className="mt-2 text-sm text-zinc-500">
          هنوز پروفایلی ذخیره نشده است. از فرم چندمرحله‌ای، محیط کلان، صنعت و آمیختهٔ بازاریابی را وارد کنید.
        </p>
        <Link
          href="/profile/edit"
          className="mt-4 inline-flex h-10 items-center rounded-lg bg-foreground px-4 text-sm font-medium text-background"
        >
          شروع تکمیل پروفایل
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{profile.name || "کسب‌وکار بدون نام"}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            {profile.industry || "صنعت مشخص نشده"}
            {profile.createdAt
              ? ` · ثبت ${new Date(profile.createdAt).toLocaleString("fa-IR")}`
              : ""}
          </p>
        </div>
        <Link
          href="/profile/edit"
          className="inline-flex h-10 items-center rounded-lg border border-zinc-300 px-4 text-sm font-medium dark:border-zinc-700"
        >
          ویرایش
        </Link>
      </div>
      <Section
        title="محیط کلان (PESTEL)"
        rows={[
          { label: "سیاسی", value: profile.pestel?.political ?? "" },
          { label: "اقتصادی", value: profile.pestel?.economic ?? "" },
          { label: "اجتماعی", value: profile.pestel?.social ?? "" },
          { label: "فناوری", value: profile.pestel?.technological ?? "" },
          { label: "زیست‌محیطی", value: profile.pestel?.environmental ?? "" },
          { label: "قانونی", value: profile.pestel?.legal ?? "" },
        ]}
      />
      <Section
        title="صنعت (پنج نیروی پورتر)"
        rows={[
          { label: "رقابت موجود", value: scoreLabel(profile.porter?.rivalry) },
          { label: "تازه‌واردها", value: scoreLabel(profile.porter?.newEntrantsThreat) },
          { label: "جایگزین‌ها", value: scoreLabel(profile.porter?.substitutesThreat) },
          { label: "قدرت خریداران", value: scoreLabel(profile.porter?.buyerPower) },
          { label: "قدرت تأمین‌کنندگان", value: scoreLabel(profile.porter?.supplierPower) },
        ]}
      />
      <Section
        title="سطح خرد (۴پی / ۷پی)"
        rows={[
          { label: "محصول", value: profile.mix?.product ?? "" },
          { label: "قیمت", value: profile.mix?.price ?? "" },
          { label: "مکان", value: profile.mix?.place ?? "" },
          { label: "ترویج", value: profile.mix?.promotion ?? "" },
          { label: "افراد", value: profile.mix?.people ?? "" },
          { label: "فرآیند", value: profile.mix?.process ?? "" },
          { label: "شواهد فیزیکی", value: profile.mix?.physicalEvidence ?? "" },
        ]}
      />
    </div>
  );
}

async function ProfileContent() {
  const profile = await getBusinessProfile();
  return <ProfileView profile={profile} />;
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">در حال بارگذاری پروفایل…</p>}>
      <ProfileContent />
    </Suspense>
  );
}
