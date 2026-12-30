import Link from "next/link";
import { connection } from "next/server";

import { ViewEditSwitch } from "@/components/dashboard/view-edit-switch";
import { PestelProfileCard, PorterProfileCard } from "@/components/profile/strategy-profile-cards";
import { ProfileWizard } from "@/components/profile/profile-wizard";
import { Card } from "@/components/ui/card";
import { getBusinessProfile, type BusinessProfile } from "@/lib/actions/profile-actions";
import { formatUtcTimestamp } from "@/lib/dates";
import { isEditMode } from "@/lib/view-mode";

export const maxDuration = 60;

function ProfileView({ profile }: { profile: BusinessProfile | null }) {
  if (!profile) {
    return (
      <Card>
        <h1 className="text-2xl font-semibold leading-title">محیط کلان</h1>
        <p className="mt-2 text-sm leading-body text-muted-foreground">
          هنوز محیط کلانی ذخیره نشده است. از فرم چندمرحله‌ای، کشور، صنعت و شاخص‌های کلان و میانی را وارد کنید.
        </p>
        <Link
          href="/profile?mode=edit"
          className="mt-field inline-flex h-(--control-height) items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-primary/90"
        >
          شروع ویرایش محیط کلان
        </Link>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">{profile.name || "کسب‌وکار بدون نام"}</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          {profile.industry || "صنعت مشخص نشده"}
          {profile.createdAt ? ` · ثبت ${formatUtcTimestamp(profile.createdAt)}` : ""}
        </p>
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

function ProfileEdit({ profile }: { profile: BusinessProfile | null }) {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">ویرایش محیط کلان</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          دو تب: شاخص‌های محیط کلان و نیروهای رقابتی. ذخیره در پایان، هر دو لایه را یکجا می‌نویسد. محیط خرد در تب مستقل ثبت می‌شود.
        </p>
      </div>
      <Card>
        <ProfileWizard profile={profile} />
      </Card>
    </div>
  );
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  await connection();
  const [{ mode }, profile] = await Promise.all([searchParams, getBusinessProfile()]);
  const editing = isEditMode(mode);

  return (
    <div className="flex flex-col gap-section">
      <ViewEditSwitch
        viewHref="/profile"
        editHref="/profile?mode=edit"
        mode={editing ? "edit" : "view"}
      />
      {editing ? <ProfileEdit profile={profile} /> : <ProfileView profile={profile} />}
    </div>
  );
}
