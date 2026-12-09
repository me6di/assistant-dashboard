import Link from "next/link";

import { Card } from "@/components/ui/card";

export function ExecutiveSummary({
  items,
}: {
  items: Array<{ href: string; label: string; value: string }>;
}) {
  return (
    <section className="grid gap-field sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Card>
            <p className="text-xs font-medium leading-label text-muted-foreground">{item.label}</p>
            <p className="mt-2 text-3xl font-bold leading-kpi tabular-nums">{item.value}</p>
          </Card>
        </Link>
      ))}
    </section>
  );
}
