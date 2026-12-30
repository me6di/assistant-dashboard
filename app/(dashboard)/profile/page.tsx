import Link from "next/link";
import { connection } from "next/server";

import { PestelProfileCard, PorterProfileCard } from "@/components/profile/strategy-profile-cards";
import { Card } from "@/components/ui/card";
import { getBusinessProfile, type BusinessProfile } from "@/lib/actions/profile-actions";
import { formatUtcTimestamp } from "@/lib/dates";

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
      <h2 className="text-base font-semibold leading-section">{title}</h2>
      {filled ? (
        <dl className="mt-field flex flex-col gap-3">
          {rows.map((row) => (
            <div key={row.label}>
              <dt className="text-xs font-medium leading-label text-muted-foreground">{row.label}</dt>
              <dd className="mt-1 text-sm leading-body whitespace-pre-wrap tabular-nums">
                {row.value.trim() || "—"}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-3 text-sm leading-body text-muted-foreground">هنوز تکمیل نشده است.</p>
      )}
    </Card>
  );
}

function ProfileView({ profile }: { profile: BusinessProfile | null }) {
  if (!profile) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold leading-title">محیط کلان</h1>
        <p className="mt-2 text-sm leading-body text-muted-foreground">
          هنوز محیط کلانی ذخیره نشده است. از فرم چندمرحله‌ای، کشور، صنعت، شاخص‌های کلان و آمیختهٔ بازاریابی را وارد کنید.
        </p>
        <Link
          href="/profile/edit"
          className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-primary/90"
        >
          شروع ویرایش محیط کلان
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold leading-title">{profile.name || "کسب‌وکار بدون نام"}</h1>
          <p className="mt-1 text-sm leading-body text-muted-foreground">
            {profile.industry || "صنعت مشخص نشده"}
            {profile.createdAt ? ` · ثبت ${formatUtcTimestamp(profile.createdAt)}` : ""}
          </p>
        </div>
        <Link
          href="/profile/edit"
          className="inline-flex h-(--control-height) items-center rounded-md bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-secondary/80"
        >
          ویرایش محیط کلان
        </Link>
      </div>
      <PestelProfileCard
        summaries={
          profile.pestel
            ? {
                political: profile.pestel.political,
                economic: profile.pestel.economic,
                social: profile.pestel.social,
                technological: profile.pestel.technological,
                environmental: profile.pestel.environmental,
                legal: profile.pestel.legal,
              }
            : null
        }
        indicators={profile.pestel?.indicators ?? null}
        fallbackIndustry={profile.industry}
      />
      <PorterProfileCard
        scores={
          profile.porter
            ? {
                rivalry: profile.porter.rivalry,
                newEntrantsThreat: profile.porter.newEntrantsThreat,
                substitutesThreat: profile.porter.substitutesThreat,
                buyerPower: profile.porter.buyerPower,
                supplierPower: profile.porter.supplierPower,
              }
            : null
        }
        indicators={profile.porter?.indicators ?? null}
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

export default async function ProfilePage() {
  await connection();
  const profile = await getBusinessProfile();
  return <ProfileView profile={profile} />;
}
