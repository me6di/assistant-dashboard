"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function PestelWebReportDialog({
  open,
  pending,
  title,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  pending: boolean;
  title: string;
  onOpenChange: (open: boolean) => void;
  onSubmit: (input: { urls: string[]; reportText: string }) => void;
}) {
  const [urls, setUrls] = useState(["", "", "", "", ""]);
  const [reportText, setReportText] = useState("");

  function reset() {
    setUrls(["", "", "", "", ""]);
    setReportText("");
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>استخراج از لینک یا گزارش سایت</DialogTitle>
          <DialogDescription>
            {title} حداکثر ۵ لینک وارد کنید. اگر سایت دسترسی سرور را بست، متن گزارش را در کادر پایین
            بچسبانید.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-field">
          {urls.map((url, index) => (
            <label key={index} className="flex flex-col gap-1">
              <span className="text-xs font-medium leading-label text-muted-foreground">
                لینک {(index + 1).toLocaleString("fa-IR")}
              </span>
              <Input
                value={url}
                onChange={(event) =>
                  setUrls((current) =>
                    current.map((item, itemIndex) =>
                      itemIndex === index ? event.target.value : item,
                    ),
                  )
                }
                placeholder="https://"
                inputMode="url"
                autoComplete="off"
                disabled={pending}
              />
            </label>
          ))}
          <label className="flex flex-col gap-1">
            <span className="text-xs font-medium leading-label text-muted-foreground">
              متن گزارش (اختیاری)
            </span>
            <Textarea
              rows={6}
              value={reportText}
              onChange={(event) => setReportText(event.target.value)}
              placeholder="اگر لینک باز نشد، متن گزارش را اینجا قرار دهید."
              disabled={pending}
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              انصراف
            </Button>
            <Button
              type="button"
              disabled={pending}
              onClick={() =>
                onSubmit({
                  urls: urls.map((item) => item.trim()).filter(Boolean),
                  reportText: reportText.trim(),
                })
              }
            >
              {pending ? "در حال بررسی گزارش…" : "استخراج و اعمال روی فرم"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
