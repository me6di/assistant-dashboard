import type { BreakEvenPoint } from "@/lib/finance";

export function BreakEvenChart({
  series,
  breakEvenUnits,
}: {
  series: BreakEvenPoint[];
  breakEvenUnits: number;
}) {
  const width = 360;
  const height = 180;
  const pad = { top: 16, right: 12, bottom: 28, left: 12 };
  const maxUnits = Math.max(...series.map((point) => point.units), 1);
  const maxValue = Math.max(...series.flatMap((point) => [point.revenue, point.cost]), 1);
  const x = (units: number) => pad.left + ((width - pad.left - pad.right) * units) / maxUnits;
  const y = (value: number) =>
    pad.top + ((height - pad.top - pad.bottom) * (1 - value / maxValue));
  const path = (key: "revenue" | "cost") =>
    series
      .map((point, index) => `${index === 0 ? "M" : "L"} ${x(point.units)} ${y(point[key])}`)
      .join(" ");
  const breakEvenX = x(breakEvenUnits);

  return (
    <figure className="flex flex-col gap-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-48 w-full"
        role="img"
        aria-label="مقایسه درآمد و هزینه تا نقطه سربه‌سر"
      >
        <line
          x1={pad.left}
          y1={height - pad.bottom}
          x2={width - pad.right}
          y2={height - pad.bottom}
          stroke="var(--border)"
        />
        <line
          x1={breakEvenX}
          y1={pad.top}
          x2={breakEvenX}
          y2={height - pad.bottom}
          stroke="var(--chart-3)"
          strokeDasharray="4 4"
        />
        <path d={path("cost")} fill="none" stroke="var(--chart-2)" strokeWidth="2" />
        <path d={path("revenue")} fill="none" stroke="var(--chart-1)" strokeWidth="2" />
      </svg>
      <figcaption className="flex flex-wrap gap-4 text-xs font-medium leading-label text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-4 rounded-full" style={{ background: "var(--chart-1)" }} />
          درآمد
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-4 rounded-full" style={{ background: "var(--chart-2)" }} />
          هزینه
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-4 rounded-full" style={{ background: "var(--chart-3)" }} />
          نقطه سربه‌سر
        </span>
      </figcaption>
    </figure>
  );
}
