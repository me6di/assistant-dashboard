import Link from "next/link";

export function ViewEditSwitch({
  viewHref,
  editHref,
  mode,
}: {
  viewHref: string;
  editHref: string;
  mode: "view" | "edit";
}) {
  const itemClass = (active: boolean) =>
    `inline-flex h-8 flex-1 items-center justify-center rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors duration-(--duration-fast) ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      active
        ? "bg-background text-foreground shadow-xs"
        : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div
      className="inline-flex h-10 w-full max-w-xl items-center rounded-lg bg-muted p-1 text-muted-foreground"
      role="tablist"
      aria-label="حالت نمایش یا ویرایش"
    >
      <Link href={viewHref} role="tab" aria-selected={mode === "view"} className={itemClass(mode === "view")}>
        نمای گزارش
      </Link>
      <Link href={editHref} role="tab" aria-selected={mode === "edit"} className={itemClass(mode === "edit")}>
        ویرایش و ورود داده
      </Link>
    </div>
  );
}
