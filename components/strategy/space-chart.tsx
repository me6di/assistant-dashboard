import { formatStrategyNumberFa, spaceQuadrantLabels, type SpaceQuadrant } from "@/lib/strategy-module-framework";

export function SpaceChart({
  x,
  y,
  quadrant,
}: {
  x: number;
  y: number;
  quadrant: SpaceQuadrant;
}) {
  const size = 320;
  const pad = 36;
  const inner = size - pad * 2;
  const origin = pad + inner / 2;
  const scale = inner / 24;
  const px = origin + x * scale;
  const py = origin - y * scale;

  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="نمودار چهار ربع SPACE"
        className="h-auto w-full max-w-md text-foreground"
      >
        <rect x={pad} y={pad} width={inner} height={inner} fill="var(--card)" stroke="var(--border)" />
        <rect x={origin} y={pad} width={inner / 2} height={inner / 2} fill="var(--success-soft)" />
        <rect x={pad} y={pad} width={inner / 2} height={inner / 2} fill="var(--info-soft)" />
        <rect x={pad} y={origin} width={inner / 2} height={inner / 2} fill="var(--destructive-soft)" />
        <rect x={origin} y={origin} width={inner / 2} height={inner / 2} fill="var(--warning-soft)" />
        <line x1={origin} y1={pad} x2={origin} y2={pad + inner} stroke="var(--border)" />
        <line x1={pad} y1={origin} x2={pad + inner} y2={origin} stroke="var(--border)" />
        <line x1={origin} y1={origin} x2={px} y2={py} stroke="var(--chart-1)" strokeWidth="2" />
        <circle cx={px} cy={py} r="6" fill="var(--chart-1)" />
        <text x={origin + inner / 4} y={pad + 16} textAnchor="middle" className="fill-success" fontSize="11">
          تهاجمی
        </text>
        <text x={pad + inner / 4} y={pad + 16} textAnchor="middle" className="fill-info" fontSize="11">
          محافظه‌کارانه
        </text>
        <text x={pad + inner / 4} y={pad + inner - 8} textAnchor="middle" className="fill-destructive" fontSize="11">
          تدافعی
        </text>
        <text x={origin + inner / 4} y={pad + inner - 8} textAnchor="middle" className="fill-warning" fontSize="11">
          رقابتی
        </text>
        <text x={size / 2} y={size - 8} textAnchor="middle" className="fill-muted-foreground" fontSize="10">
          محور X = میانگین CA + میانگین IS
        </text>
        <text
          x={14}
          y={size / 2}
          textAnchor="middle"
          className="fill-muted-foreground"
          fontSize="10"
          transform={`rotate(-90 14 ${size / 2})`}
        >
          محور Y = میانگین FS + میانگین ES
        </text>
      </svg>
      <p className="text-xs font-medium leading-label text-muted-foreground tabular-nums">
        مختصات: X={formatStrategyNumberFa(x)} ، Y={formatStrategyNumberFa(y)} · ربع {spaceQuadrantLabels[quadrant]}
      </p>
    </div>
  );
}
