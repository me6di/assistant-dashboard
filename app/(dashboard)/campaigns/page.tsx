import { CampaignsBoard } from "@/components/campaigns/campaigns-board";
import { getCampaigns } from "@/lib/actions/campaign-actions";

export default async function CampaignsPage() {
  const campaigns = await getCampaigns();

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-section">
      <div>
        <h1 className="text-2xl font-semibold leading-title">کمپین‌ساز و جدول هدف‌گذاری فروش</h1>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          کمپین‌های بازاریابی شرکت را ببینید و کمپین تازه را از همین‌جا ثبت کنید.
        </p>
      </div>
      <CampaignsBoard campaigns={campaigns} />
    </div>
  );
}
