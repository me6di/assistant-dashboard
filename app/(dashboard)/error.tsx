"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-field">
      <h1 className="text-2xl font-semibold leading-title">خواندن این صفحه ممکن نشد</h1>
      <p className="text-sm leading-body text-muted-foreground">
        خطایی در سرور رخ داد. جزئیات فنی به مرورگر فرستاده نمی‌شود.
      </p>
      <div>
        <Button type="button" onClick={() => retry()}>
          تلاش دوباره
        </Button>
      </div>
    </div>
  );
}
