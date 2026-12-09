import { Card } from "@/components/ui/card";

export default function PublicSurveyNotFound() {
  return (
    <Card className="flex flex-col gap-field">
      <h1 className="text-2xl font-semibold leading-title">این پرسشنامه پیدا نشد</h1>
      <p className="text-sm leading-body text-muted-foreground">
        ممکن است لینک اشتباه باشد یا پرسشنامه دیگر در دسترس نباشد.
      </p>
    </Card>
  );
}
