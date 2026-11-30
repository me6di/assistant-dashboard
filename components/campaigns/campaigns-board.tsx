"use client";

import { CampaignDialog } from "@/components/campaigns/campaign-dialog";
import { DataTable } from "@/components/campaigns/data-table";
import type { SavedCampaign } from "@/lib/campaign-schema";

export function CampaignsBoard({ campaigns }: { campaigns: SavedCampaign[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-start">
        <CampaignDialog />
      </div>
      <DataTable data={campaigns} />
    </div>
  );
}
