"use client";

import { createColumnHelper, tableFeatures } from "@tanstack/react-table";

import { campaignStatusLabels, type SavedCampaign } from "@/lib/campaign-schema";

export const campaignTableFeatures = tableFeatures({});

const helper = createColumnHelper<typeof campaignTableFeatures, SavedCampaign>();

const budgetFormat = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const dateFormat = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

function formatBudget(value: string) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return value;
  return budgetFormat.format(amount);
}

function formatDate(value: string) {
  return dateFormat.format(new Date(`${value}T00:00:00.000Z`));
}

const statusTone: Record<SavedCampaign["status"], string> = {
  DRAFT: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200",
  ACTIVE: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  PAUSED: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  COMPLETED: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
};

export const campaignColumns = helper.columns([
  helper.accessor("name", { header: "نام" }),
  helper.accessor("targetAudience", {
    header: "مخاطب هدف",
    cell: ({ row }) => (
      <span className="block max-w-56 truncate">{row.original.targetAudience}</span>
    ),
  }),
  helper.accessor("budget", {
    header: "بودجه",
    cell: ({ row }) => formatBudget(row.original.budget),
  }),
  helper.accessor("startDate", {
    header: "شروع",
    cell: ({ row }) => formatDate(row.original.startDate),
  }),
  helper.accessor("endDate", {
    header: "پایان",
    cell: ({ row }) => formatDate(row.original.endDate),
  }),
  helper.accessor("status", {
    header: "وضعیت",
    cell: ({ row }) => (
      <span
        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusTone[row.original.status]}`}
      >
        {campaignStatusLabels[row.original.status]}
      </span>
    ),
  }),
  helper.accessor("promotionalTools", {
    header: "ابزارهای تبلیغاتی",
    cell: ({ row }) => (
      <span className="block max-w-64 whitespace-normal">
        {row.original.promotionalTools.join("، ")}
      </span>
    ),
  }),
]);
