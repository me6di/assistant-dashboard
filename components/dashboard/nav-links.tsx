import Link from "next/link";
import {
  BanknotesIcon,
  ChartBarIcon,
  ClipboardDocumentListIcon,
  DocumentChartBarIcon,
  FlagIcon,
  LightBulbIcon,
  MegaphoneIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

const links = [
  { href: "/", label: "داشبورد", icon: ChartBarIcon },
  { href: "/profile", label: "محیط کلان", icon: UserCircleIcon },
  { href: "/micro-environment", label: "محیط خرد", icon: UserCircleIcon },
  { href: "/strategy", label: "استراتژی", icon: LightBulbIcon },
  { href: "/marketing-goals", label: "اهداف بازاریابی", icon: FlagIcon },
  { href: "/campaigns", label: "کمپین‌ها", icon: MegaphoneIcon },
  { href: "/surveys", label: "نظرسنجی‌ها", icon: ClipboardDocumentListIcon },
  { href: "/finance", label: "مالی و امکان‌سنجی", icon: BanknotesIcon },
  { href: "/reports", label: "گزارش مدیریتی", icon: DocumentChartBarIcon },
];

export function DashboardNavLinks({ pathname }: { pathname: string }) {
  return (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {links.map((link) => {
        const active =
          link.href === "/"
            ? pathname === "/"
            : link.href === "/surveys"
              ? pathname === "/surveys" || pathname.startsWith("/surveys/")
              : link.href === "/profile"
                ? pathname === "/profile" || pathname.startsWith("/profile/")
                : link.href === "/micro-environment"
                  ? pathname === "/micro-environment" || pathname.startsWith("/micro-environment/")
                  : pathname === link.href;
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-(--duration-fast) ease-standard ${
              active
                ? "bg-sidebar-accent text-sidebar-foreground"
                : "text-sidebar-muted hover:bg-sidebar-accent hover:text-sidebar-foreground"
            }`}
          >
            <Icon className="h-5 w-5" />
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
