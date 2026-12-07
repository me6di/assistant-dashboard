import Link from "next/link";

export default function DashboardNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-field">
      <h1 className="text-2xl font-semibold leading-title">این مورد پیدا نشد</h1>
      <p className="text-sm leading-body text-muted-foreground">رکورد درخواستی در پایگاه داده نیست.</p>
      <Link
        href="/"
        className="text-sm font-medium text-muted-foreground transition-colors duration-(--duration-fast) ease-standard hover:text-foreground"
      >
        بازگشت به نمای کلی
      </Link>
    </div>
  );
}
