import Link from "next/link";
import {
  ChartBarIcon,
  ClipboardDocumentListIcon,
  FlagIcon,
  MegaphoneIcon,
  PencilSquareIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";

const links = [
  { href: "/", label: "داشبورد", icon: ChartBarIcon },
  { href: "/profile", label: "پروفایل", icon: UserCircleIcon },
  { href: "/profile/edit", label: "ویرایش پروفایل", icon: PencilSquareIcon },
  { href: "/marketing-goals", label: "اهداف بازاریابی", icon: FlagIcon },
  { href: "/campaigns", label: "کمپین‌ها", icon: MegaphoneIcon },
  { href: "/surveys", label: "نظرسنجی‌ها", icon: ClipboardDocumentListIcon },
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
              : pathname === link.href;
        const Icon = link.icon;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
              active ? "bg-zinc-800 text-white" : "text-zinc-300 hover:bg-zinc-900"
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
