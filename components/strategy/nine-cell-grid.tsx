export function NineCellGrid({
  title,
  cells,
  activeIndex,
}: {
  title: string;
  cells: Array<{ label: string; tone: "grow" | "hold" | "harvest" | "invest" | "selective" }>;
  activeIndex: number | null;
}) {
  const toneClass = {
    grow: "bg-success-soft text-success",
    invest: "bg-success-soft text-success",
    hold: "bg-warning-soft text-warning",
    selective: "bg-info-soft text-info",
    harvest: "bg-muted text-muted-foreground",
  } as const;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium leading-label text-muted-foreground">{title}</p>
      <div className="grid grid-cols-3 gap-2">
        {cells.map((cell, index) => (
          <div
            key={`${cell.label}-${index}`}
            className={`rounded-md border px-2 py-3 text-center text-xs font-medium leading-label ${toneClass[cell.tone]} ${
              activeIndex === index ? "border-primary ring-2 ring-ring" : "border-border"
            }`}
          >
            {cell.label}
          </div>
        ))}
      </div>
    </div>
  );
}
