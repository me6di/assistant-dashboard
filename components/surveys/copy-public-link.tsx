"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CopyPublicLinkButton({ surveyId }: { surveyId: string }) {
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copyLink() {
    const url = `${window.location.origin}/s/${surveyId}`;
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("کپی شد");
    } catch {
      setFeedback("کپی نشد، دوباره تلاش کنید.");
    }
  }

  const failed = feedback !== null && feedback !== "کپی شد";

  return (
    <div className="flex flex-col items-start gap-1">
      <Button type="button" variant="secondary" onClick={copyLink}>
        {feedback === "کپی شد" ? "کپی شد" : "کپی لینک عمومی"}
      </Button>
      <span
        aria-live="polite"
        className={cn(
          "text-xs font-medium leading-label",
          failed ? "text-destructive" : "sr-only",
        )}
      >
        {feedback ?? ""}
      </span>
    </div>
  );
}
