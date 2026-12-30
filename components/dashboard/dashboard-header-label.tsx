"use client";

import { usePathname } from "next/navigation";

const pageLabels: { href: string; label: string; prefix?: boolean }[] = [
  { href: "/", label: "نمای کلی" },
  { href: "/profile/edit", label: "ویرایش محیط کلان" },
  { href: "/profile", label: "محیط کلان" },
  { href: "/micro-environment/edit", label: "ویرایش محیط خرد" },
  { href: "/micro-environment", label: "محیط خرد" },
  { href: "/marketing-goals", label: "اهداف بازاریابی" },
  { href: "/campaigns", label: "کمپین‌ساز و جدول هدف‌گذاری فروش" },
  { href: "/finance", label: "مالی و امکان‌سنجی" },
  { href: "/reports", label: "گزارش مدیریتی" },
  { href: "/surveys", label: "تحقیقات بازار و فرم‌ساز", prefix: true },
];

export function dashboardHeaderLabel(pathname: string): string {
  if (pathname.startsWith("/surveys/") && pathname.endsWith("/build")) {
    return "فرم‌ساز نظرسنجی";
  }
  if (pathname.startsWith("/surveys/") && pathname.endsWith("/results")) {
    return "نتایج نظرسنجی";
  }

  const match = pageLabels.find((item) =>
    item.prefix ? pathname === item.href || pathname.startsWith(`${item.href}/`) : pathname === item.href,
  );
  return match?.label ?? "فضای کاری";
}

export function DashboardHeaderLabel() {
  const pathname = usePathname();
  return (
    <p className="text-xs font-medium leading-label text-muted-foreground">
      {dashboardHeaderLabel(pathname)}
    </p>
  );
}
