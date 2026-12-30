import { formatPriceFa, vanWestendorpRange } from "@/lib/micro-framework";

export function VanWestendorpRange({
  tooCheap,
  cheap,
  expensive,
  tooExpensive,
}: {
  tooCheap: unknown;
  cheap: unknown;
  expensive: unknown;
  tooExpensive: unknown;
}) {
  const range = vanWestendorpRange({ tooCheap, cheap, expensive, tooExpensive });
  if (!range) {
    return (
      <p className="text-sm leading-body text-muted-foreground">
        چهار نقطه قیمتی کامل نیست و بازه قابل قبول محاسبه نشد.
      </p>
    );
  }

  return (
    <div className="rounded-lg border border-border bg-muted/60 p-3">
      <p className="text-xs font-medium leading-label text-muted-foreground">
        بازه قیمت قابل قبول (PMC تا PME)
      </p>
      <p className="mt-1 text-3xl font-bold leading-kpi tabular-nums">
        {formatPriceFa(range.pmc)} تا {formatPriceFa(range.pme)}
      </p>
    </div>
  );
}
