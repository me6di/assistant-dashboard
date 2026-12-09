"use client";

import Link from "next/link";
import { createColumnHelper } from "@tanstack/react-table";

import { CopyPublicLinkButton } from "@/components/surveys/copy-public-link";
import { dataTableFeatures } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatUtcCalendarOrDash, formatUtcTimestamp } from "@/lib/dates";
import { surveyStatusLabels, type SavedSurvey } from "@/lib/survey-schema";

const helper = createColumnHelper<typeof dataTableFeatures, SavedSurvey>();

export const surveyColumns = helper.columns([
  helper.accessor("title", { header: "عنوان" }),
  helper.accessor("description", {
    header: "توضیحات",
    cell: ({ row }) => (
      <span className="block max-w-72 truncate">{row.original.description ?? "—"}</span>
    ),
  }),
  helper.accessor("status", {
    header: "وضعیت",
    cell: ({ row }) => (
      <StatusBadge status={row.original.status} label={surveyStatusLabels[row.original.status]} />
    ),
  }),
  helper.accessor("expiresAt", {
    header: "انقضا",
    cell: ({ row }) => formatUtcCalendarOrDash(row.original.expiresAt),
  }),
  helper.accessor("questionCount", {
    header: "سوال‌ها",
  }),
  helper.accessor("createdAt", {
    header: "ایجاد",
    cell: ({ row }) => formatUtcTimestamp(row.original.createdAt),
  }),
  helper.display({
    id: "actions",
    header: "عملیات",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Link
          href={`/surveys/${row.original.id}/build`}
          className="inline-flex h-(--control-height) items-center rounded-md border border-input bg-secondary px-3 text-xs font-medium text-secondary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-secondary/80"
        >
          ساخت سوالات
        </Link>
        <Link
          href={`/surveys/${row.original.id}/results`}
          className="inline-flex h-(--control-height) items-center gap-2 rounded-md border border-input bg-secondary px-3 text-xs font-medium text-secondary-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-secondary/80"
        >
          نتایج و تحلیل
          <span className="tabular-nums">{row.original.responseCount}</span>
        </Link>
        <CopyPublicLinkButton surveyId={row.original.id} />
      </div>
    ),
  }),
]);
