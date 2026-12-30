import Link from "next/link";
import { connection } from "next/server";

import { PestelProfileCard, PorterProfileCard } from "@/components/profile/strategy-profile-cards";
import { Card } from "@/components/ui/card";
import { getBusinessProfile, type BusinessProfile } from "@/lib/actions/profile-actions";
import { formatUtcTimestamp } from "@/lib/dates";

function ProfileView({ profile }: { profile: BusinessProfile | null }) {
  if (!profile) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold leading-title">محیط کلان</h1>
        <p className="mt-2 text-sm leading-body text-muted-foreground">
          هنوز محیط کلانی ذخیره نشده است. از فرم چندمرحله‌ای، کشور، صنعت و شاخص‌های کلان و میانی را وارد کنید.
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
      <Card>
        <h2 className="text-base font-semibold leading-section">محیط خرد</h2>
        <p className="mt-2 text-sm leading-body text-muted-foreground">
          سوالات، شاخص‌ها و مدل‌های محیط خرد در تب مستقل ثبت و مشاهده می‌شوند.
        </p>
        <Link
          href="/micro-environment"
          className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-secondary/80"
        >
          رفتن به محیط خرد
        </Link>
      </Card>
    </div>
  );
}

export default async function ProfilePage() {
  await connection();
  const profile = await getBusinessProfile();
  return <ProfileView profile={profile} />;
}
