import { z } from "zod";

export const campaignStatuses = ["DRAFT", "ACTIVE", "PAUSED", "COMPLETED"] as const;

export const creatableCampaignStatuses = ["DRAFT", "ACTIVE", "COMPLETED"] as const;

export type CampaignStatus = (typeof campaignStatuses)[number];

export const campaignStatusLabels: Record<CampaignStatus, string> = {
  DRAFT: "برنامه‌ریزی‌شده",
  ACTIVE: "در حال اجرا",
  PAUSED: "متوقف",
  COMPLETED: "پایان‌یافته",
};

export const promotionalToolOptions = [
  "اینستاگرام",
  "لینکدین",
  "ایمیل",
  "پیامک",
  "تبلیغات کلیکی",
  "سئو و محتوا",
  "اینفلوئنسر",
  "رویداد",
] as const;

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const campaignFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "نام کمپین را وارد کنید.")
      .max(120, "نام کمپین نباید بیشتر از ۱۲۰ نویسه باشد."),
    targetAudience: z
      .string()
      .trim()
      .min(2, "مخاطب هدف را وارد کنید.")
      .max(300, "مخاطب هدف نباید بیشتر از ۳۰۰ نویسه باشد."),
    budget: z
      .string()
      .trim()
      .regex(/^\d+(\.\d{1,2})?$/, "بودجه را به صورت عدد، حداکثر با دو رقم اعشار، وارد کنید.")
      .refine((value) => value.split(".")[0].length <= 12, "بودجه از سقف مجاز بیشتر است."),
    startDate: z.string().regex(datePattern, "تاریخ شروع معتبر نیست."),
    endDate: z.string().regex(datePattern, "تاریخ پایان معتبر نیست."),
    status: z.enum(creatableCampaignStatuses, { error: "وضعیت کمپین را انتخاب کنید." }),
    promotionalTools: z
      .array(z.enum(promotionalToolOptions))
      .min(1, "حداقل یک ابزار تبلیغاتی انتخاب کنید."),
  })
  .refine((value) => value.endDate >= value.startDate, {
    message: "تاریخ پایان نباید قبل از تاریخ شروع باشد.",
    path: ["endDate"],
  });

export type CampaignFormInput = z.infer<typeof campaignFormSchema>;

export type SavedCampaign = {
  id: string;
  name: string;
  targetAudience: string;
  budget: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  promotionalTools: string[];
  createdAt: string;
};
