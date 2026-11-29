import { Suspense } from "react";

import { ProfileWizard } from "@/components/profile/profile-wizard";
import { Card } from "@/components/ui/card";
import { getBusinessProfile } from "@/lib/actions/profile-actions";

export default function EditProfilePage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">در حال بارگذاری…</p>}>
      <EditProfileForm />
    </Suspense>
  );
}

async function EditProfileForm() {
  let profile = null;
  let warning: string | null = null;
  try {
    profile = await getBusinessProfile();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "profile load failed");
    warning = "خواندن پروفایل از پایگاه داده ممکن نشد. فرم را پر کنید و دوباره ذخیره کنید.";
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">تکمیل پروفایل</h1>
        <p className="mt-1 text-sm text-zinc-500">
          سه تب: محیط کلان، نیروهای صنعت، و آمیخته بازاریابی. ذخیره در پایان، هر سه لایه را یکجا می‌نویسد.
        </p>
      </div>
      {warning ? <p className="text-sm text-red-600">{warning}</p> : null}
      <Card>
        <ProfileWizard profile={profile} />
      </Card>
    </div>
  );
}
