export default function PublicSurveyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 w-full max-w-xl items-center px-page">
          <p className="text-sm font-semibold">پرسشنامه</p>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col p-page">{children}</main>
    </div>
  );
}
