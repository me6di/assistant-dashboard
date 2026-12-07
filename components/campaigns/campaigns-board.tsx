"use client";

import { CampaignDialog } from "@/components/campaigns/campaign-dialog";
import { campaignColumns } from "@/components/campaigns/columns";
import { DataTable } from "@/components/ui/data-table";
import type { SavedCampaign } from "@/lib/campaign-schema";

export function CampaignsBoard({ campaigns }: { campaigns: SavedCampaign[] }) {
  return (
    <div className="flex flex-col gap-field">
      <div className="flex justify-start">
        <CampaignDialog />
      </div>
      <DataTable columns={campaignColumns} data={campaigns} emptyMessage="هنوز کمپینی ثبت نشده است." />
    </div>
  );
}
