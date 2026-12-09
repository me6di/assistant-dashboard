"use client";

import { CampaignActualsDialog } from "@/components/finance/campaign-actuals-dialog";
import { CampaignResultBadge } from "@/components/finance/finance-badges";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney, formatPercent, formatRatio } from "@/lib/finance-format";
import type { CampaignFinanceRow } from "@/lib/finance-schema";

export function CampaignFinanceTable({ campaigns }: { campaigns: CampaignFinanceRow[] }) {
  return (
    <section className="flex flex-col gap-field">
      <div>
        <h2 className="text-lg font-semibold leading-section">ROI و عملکرد کمپین‌ها</h2>
        <p className="mt-1 text-sm leading-body text-muted-foreground">
          بودجه برنامه‌ریزی‌شده را با هزینه، درآمد و هزینه جذب واقعی مقایسه کنید.
        </p>
      </div>
      {campaigns.length === 0 ? (
        <Card>
          <p className="text-sm leading-body text-muted-foreground">هنوز کمپینی برای این شرکت ثبت نشده است.</p>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>کمپین</TableHead>
                <TableHead>بودجه</TableHead>
                <TableHead>هزینه واقعی</TableHead>
                <TableHead>درآمد واقعی</TableHead>
                <TableHead>ROI</TableHead>
                <TableHead>ROAS</TableHead>
                <TableHead>CAC</TableHead>
                <TableHead>وضعیت</TableHead>
                <TableHead>عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.map((campaign) => (
                <TableRow key={campaign.id}>
                  <TableCell className="whitespace-normal font-medium">{campaign.name}</TableCell>
                  <TableCell>{formatMoney(campaign.budget)}</TableCell>
                  <TableCell>{formatMoney(campaign.actualSpend)}</TableCell>
                  <TableCell>{formatMoney(campaign.actualRevenue)}</TableCell>
                  <TableCell>{formatPercent(campaign.roiPercent)}</TableCell>
                  <TableCell>{formatRatio(campaign.roas)}</TableCell>
                  <TableCell>{formatMoney(campaign.cac)}</TableCell>
                  <TableCell>
                    <CampaignResultBadge roiPercent={campaign.roiPercent} />
                  </TableCell>
                  <TableCell>
                    <CampaignActualsDialog row={campaign} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}
