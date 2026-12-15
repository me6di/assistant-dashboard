"use client";

import { Button } from "@/components/ui/button";

export function PrintReportButton() {
  return (
    <Button variant="secondary" className="print:hidden" onClick={() => window.print()}>
      چاپ / دانلود PDF
    </Button>
  );
}
