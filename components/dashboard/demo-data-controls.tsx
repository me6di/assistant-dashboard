"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { clearWorkspaceData, seedRealisticDemoData } from "@/lib/actions/demo-actions";

type DemoDialog = "seed" | "clear" | null;

export function DemoDataControls() {
  const router = useRouter();
  const [dialog, setDialog] = useState<DemoDialog>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function runAction(kind: Exclude<DemoDialog, null>) {
    setError(null);
    setNotice(null);
    setPending(true);
    try {
      const result = kind === "seed" ? await seedRealisticDemoData() : await clearWorkspaceData();
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setDialog(null);
      setNotice(
        kind === "seed"
          ? "داده‌های نمونه کافه و برشته‌کاری سپیدار بارگذاری شد."
          : "داده‌های فضای کار پاک شد.",
      );
      router.refresh();
    } catch {
      setError("عملیات انجام نشد. اتصال را بررسی کنید و دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="print:hidden">
      <div className="rounded-lg border border-border bg-card p-3 text-card-foreground shadow-xs">
        <p className="text-xs font-medium leading-label text-muted-foreground">داده نمونه</p>
        <p className="mt-1 text-xs leading-label text-foreground">
          داده واقع‌گرایانه کافه سپیدار برای تست ماژول‌ها.
        </p>
        <div className="mt-3 flex flex-col gap-2">
          <Button type="button" className="w-full" onClick={() => setDialog("seed")}>
            بارگذاری داده‌های نمونه
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full bg-destructive-soft text-destructive hover:bg-destructive-soft/80"
            onClick={() => setDialog("clear")}
          >
            پاک‌سازی داده‌ها
          </Button>
        </div>
        {notice ? <p className="mt-2 text-xs font-medium leading-label text-success">{notice}</p> : null}
      </div>

      <Dialog
        open={dialog !== null}
        onOpenChange={(next) => {
          if (pending) return;
          if (!next) {
            setDialog(null);
            setError(null);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialog === "clear" ? "پاک‌سازی داده‌ها" : "بارگذاری داده‌های نمونه"}
            </DialogTitle>
            <DialogDescription>
              {dialog === "clear"
                ? "همه داده‌های فعلی فضای کار پاک می‌شود و محیط دوباره خالی خواهد شد. این کار برگشت‌پذیر نیست."
                : "داده‌های فعلی شرکت با مجموعه نمونه «کافه و برشته‌کاری سپیدار» جایگزین می‌شود. محیط کلان، اهداف، کمپین، نظرسنجی و طرح‌های مالی فعلی حذف و داده تازه درج می‌شود."}
            </DialogDescription>
          </DialogHeader>
          {error ? <p className="text-sm leading-body text-destructive">{error}</p> : null}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={dialog === "clear" ? "destructive" : "primary"}
              disabled={pending || dialog === null}
              onClick={() => {
                if (!dialog) return;
                void runAction(dialog);
              }}
            >
              {pending
                ? dialog === "clear"
                  ? "در حال پاک‌سازی…"
                  : "در حال بارگذاری…"
                : dialog === "clear"
                  ? "پاک‌سازی داده‌ها"
                  : "بارگذاری داده‌های نمونه"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => {
                setDialog(null);
                setError(null);
              }}
            >
              انصراف
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
