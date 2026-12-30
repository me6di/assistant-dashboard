"use client";

import { InformationCircleIcon } from "@heroicons/react/24/outline";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function IndicatorDefinition({
  title,
  englishTitle,
  definition,
}: {
  title: string;
  englishTitle?: string;
  definition: string;
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-(--duration-fast) ease-standard hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring print:hidden"
          aria-label={`تعریف و نقش شاخص ${title}`}
        >
          <InformationCircleIcon className="size-5" />
        </button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>تعریف و نقش شاخص</DialogTitle>
          <DialogDescription>{title}</DialogDescription>
          {englishTitle ? (
            <p className="text-xs font-medium leading-label text-muted-foreground">{englishTitle}</p>
          ) : null}
        </DialogHeader>
        <p className="text-sm leading-body text-foreground">{definition}</p>
      </DialogContent>
    </Dialog>
  );
}
