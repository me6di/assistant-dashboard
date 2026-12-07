"use client";

import { createColumnHelper } from "@tanstack/react-table";

import { dataTableFeatures } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { campaignStatusLabels, type SavedCampaign } from "@/lib/campaign-schema";
import { formatUtcCalendar } from "@/lib/dates";

const helper = createColumnHelper<typeof dataTableFeatures, SavedCampaign>();

const budgetFormat = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function formatBudget(value: string) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return value;
  return budgetFormat.format(amount);
}

export const campaignColumns = helper.columns([
  helper.accessor("name", { header: "نام" }),
  helper.accessor("targetAudience", {
    header: "مخاطب",
    cell: ({ row }) => (
      <span className="block max-w-56 truncate">{row.original.targetAudience}</span>
    ),
  }),
  helper.accessor("budget", {
    header: "بودجه",
    cell: ({ row }) => formatBudget(row.original.budget),
  }),
  helper.display({
    id: "dates",
    header: "تاریخ",
    cell: ({ row }) =>
      `${formatUtcCalendar(row.original.startDate)} تا ${formatUtcCalendar(row.original.endDate)}`,
  }),
  helper.accessor("status", {
    header: "وضعیت",
    cell: ({ row }) => (
      <StatusBadge
        status={row.original.status}
        label={campaignStatusLabels[row.original.status]}
      />
    ),
  }),
  helper.accessor("promotionalTools", {
    header: "ابزارهای ترویج",
    cell: ({ row }) => (
      <span className="block max-w-64 whitespace-normal">
        {row.original.promotionalTools.join("، ")}
      </span>
    ),
  }),
]);
