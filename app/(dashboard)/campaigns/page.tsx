import { Suspense } from "react";

import { CampaignsBoard } from "@/components/campaigns/campaigns-board";
import { getCampaigns, type SavedCampaign } from "@/lib/actions/campaign-actions";

export default function CampaignsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">در حال بارگذاری کمپین‌ها…</p>}>
      <CampaignsContent />
    </Suspense>
  );
}

async function CampaignsContent() {
  let campaigns: SavedCampaign[] = [];
  let warning: string | null = null;
  try {
    campaigns = await getCampaigns();
  } catch (error) {
    console.error(error instanceof Error ? error.message : "campaigns load failed");
    warning = "خواندن کمپین‌ها از پایگاه داده ممکن نشد.";
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">کمپین‌ساز و جدول هدف‌گذاری فروش</h1>
        <p className="mt-1 text-sm text-zinc-500">
          کمپین‌های بازاریابی شرکت را ببینید و کمپین تازه را از همین‌جا ثبت کنید.
        </p>
      </div>
      {warning ? <p className="text-sm text-red-600">{warning}</p> : null}
      <CampaignsBoard campaigns={campaigns} />
    </div>
  );
}
