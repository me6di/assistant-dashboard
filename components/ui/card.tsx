import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-card text-card-foreground shadow-xs transition-shadow duration-(--duration-base) ease-standard hover:shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
