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
import { deleteGoal } from "@/lib/actions/goal-actions";

export function GoalDeleteButton({ goalId, title }: { goalId: string; title: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    setError(null);
    setPending(true);
    try {
      const result = await deleteGoal(goalId);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setOpen(false);
      router.refresh();
    } catch {
      setError("حذف هدف انجام نشد. اتصال را بررسی کنید و دوباره تلاش کنید.");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <Button type="button" variant="destructive" onClick={() => setOpen(true)}>
        حذف
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>حذف هدف</DialogTitle>
          <DialogDescription>هدف «{title}» حذف شود؟ این کار برگشت‌پذیر نیست.</DialogDescription>
        </DialogHeader>
        {error ? <p className="text-sm leading-body text-destructive">{error}</p> : null}
        <div className="flex gap-2">
          <Button type="button" variant="destructive" disabled={pending} onClick={() => void onDelete()}>
            {pending ? "در حال حذف…" : "حذف هدف"}
          </Button>
          <Button type="button" variant="secondary" disabled={pending} onClick={() => setOpen(false)}>
            انصراف
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
