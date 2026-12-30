import { ProfileWizard } from "@/components/profile/profile-wizard";
import { Card } from "@/components/ui/card";
import { getBusinessProfile } from "@/lib/actions/profile-actions";

export const maxDuration = 60;

export default async function EditProfilePage() {
  const profile = await getBusinessProfile();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">ویرایش محیط کلان</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          سه تب: شاخص‌های محیط کلان، نیروهای رقابتی، و آمیخته بازاریابی. ذخیره در پایان، هر سه لایه را یکجا می‌نویسد.
        </p>
      </div>
      <Card>
        <ProfileWizard profile={profile} />
      </Card>
    </div>
  );
}
