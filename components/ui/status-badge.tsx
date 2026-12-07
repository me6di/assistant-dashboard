import type { CampaignStatus } from "@/lib/campaign-schema";
import type { SurveyStatus } from "@/lib/survey-schema";

type Status = CampaignStatus | SurveyStatus;

const statusTone: Record<Status, string> = {
  DRAFT: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
  ACTIVE: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  PAUSED: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  COMPLETED: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
  INACTIVE: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
};

export function StatusBadge({ status, label }: { status: Status; label: string }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusTone[status]}`}>
      {label}
    </span>
  );
}
