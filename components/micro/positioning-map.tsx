type PositioningPoint = {
  name: string;
  priceScore: number;
  qualityScore: number;
  ours?: boolean;
};

export function PositioningMap({
  ours,
  competitors,
}: {
  ours: { priceScore: number; qualityScore: number } | null;
  competitors: PositioningPoint[];
}) {
  const points: PositioningPoint[] = [
    ...(ours
      ? [{ name: "برند ما", priceScore: ours.priceScore, qualityScore: ours.qualityScore, ours: true }]
      : []),
    ...competitors,
  ];

  if (points.length === 0) {
    return (
      <p className="text-sm leading-body text-muted-foreground">امتیاز جایگاه‌یابی ثبت نشده است.</p>
    );
  }

  const size = 280;
  const pad = 28;
  const inner = size - pad * 2;
  const toX = (price: number) => pad + ((price - 1) / 9) * inner;
  const toY = (quality: number) => pad + ((10 - quality) / 9) * inner;

  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="نمودار جایگاه‌یابی قیمت و کیفیت"
        className="h-auto w-full max-w-sm text-foreground"
      >
        <rect
          x={pad}
          y={pad}
          width={inner}
          height={inner}
          fill="var(--card)"
          stroke="var(--border)"
        />
        <line
          x1={pad}
          y1={pad + inner / 2}
          x2={pad + inner}
          y2={pad + inner / 2}
          stroke="var(--border)"
        />
        <line
          x1={pad + inner / 2}
          y1={pad}
          x2={pad + inner / 2}
          y2={pad + inner}
          stroke="var(--border)"
        />
        <text x={size / 2} y={size - 6} textAnchor="middle" className="fill-muted-foreground" fontSize="10">
          قیمت
        </text>
        <text
          x={12}
          y={size / 2}
          textAnchor="middle"
          className="fill-muted-foreground"
          fontSize="10"
          transform={`rotate(-90 12 ${size / 2})`}
        >
          کیفیت
        </text>
        {points.map((point, index) => (
          <g key={`${point.name}-${index}`}>
            <circle
              cx={toX(point.priceScore)}
              cy={toY(point.qualityScore)}
              r={point.ours ? 7 : 5}
              fill={point.ours ? "var(--chart-1)" : "var(--chart-2)"}
            />
            <text
              x={toX(point.priceScore) + 8}
              y={toY(point.qualityScore) - 8}
              fontSize="10"
              className="fill-foreground"
            >
              {point.name}
            </text>
          </g>
        ))}
      </svg>
      <p className="text-xs font-medium leading-label text-muted-foreground">
        محور افقی قیمت و محور عمودی کیفیت است. نقطه برند ما با رنگ اصلی نمودار مشخص شده است.
      </p>
    </div>
  );
}
