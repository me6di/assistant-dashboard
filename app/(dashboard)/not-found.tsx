import Link from "next/link";

export default function DashboardNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-semibold">این مورد پیدا نشد</h1>
      <p className="text-sm text-zinc-500">رکورد درخواستی در پایگاه داده نیست.</p>
      <Link href="/" className="text-sm text-zinc-500 hover:text-foreground">
        بازگشت به نمای کلی
      </Link>
    </div>
  );
}
