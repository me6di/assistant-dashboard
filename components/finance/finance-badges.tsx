import type { FeasibilityStatus } from "@/lib/finance";
import { feasibilityStatusLabels } from "@/lib/finance-schema";
import { cn } from "@/lib/utils";

const statusTone: Record<FeasibilityStatus, string> = {
  FEASIBLE: "bg-success-soft text-success",
  RISKY: "bg-warning-soft text-warning",
  NOT_FEASIBLE: "bg-destructive-soft text-destructive",
};

export function FeasibilityBadge({ status }: { status: FeasibilityStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
        statusTone[status],
      )}
    >
      {feasibilityStatusLabels[status]}
    </span>
  );
}

export function CampaignResultBadge({ roiPercent }: { roiPercent: number | null }) {
  if (roiPercent === null) {
    return (
      <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
        ثبت نشده
      </span>
    );
  }

  if (roiPercent > 0) {
    return (
      <span className="inline-flex rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
        سود
      </span>
    );
  }

  if (roiPercent < 0) {
    return (
      <span className="inline-flex rounded-full bg-destructive-soft px-2 py-0.5 text-xs font-medium text-destructive">
        زیان
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
      سر‌به‌سر
    </span>
  );
}
