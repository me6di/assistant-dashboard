import type { CampaignStatus } from "@/lib/campaign-schema";
import type { SurveyStatus } from "@/lib/survey-schema";

import { cn } from "@/lib/utils";

type Status = CampaignStatus | SurveyStatus;

const statusTone: Record<Status, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  ACTIVE: "bg-success-soft text-success",
  PAUSED: "bg-warning-soft text-warning",
  COMPLETED: "bg-info-soft text-info",
  INACTIVE: "bg-muted text-muted-foreground",
};

export function StatusBadge({ status, label }: { status: Status; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
        statusTone[status],
      )}
    >
      {label}
    </span>
  );
}
