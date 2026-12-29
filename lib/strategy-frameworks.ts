import { z } from "zod";

export const pestelDirections = ["opportunity", "neutral", "threat"] as const;
export type PestelDirection = (typeof pestelDirections)[number];

export const pestelDirectionLabels: Record<PestelDirection, string> = {
  opportunity: "فرصت",
  neutral: "خنثی",
  threat: "تهدید",
};

export const pestelScoreLabels = {
  1: "اثر ناچیز",
  2: "اثر کم",
  3: "اثر متوسط",
  4: "اثر زیاد",
  5: "اثر بسیار زیاد",
} as const;

export const porterScoreLabels = {
  1: "فشار خیلی کم",
  2: "فشار کم",
  3: "فشار متوسط",
  4: "فشار زیاد",
  5: "فشار خیلی زیاد",
} as const;

export const pestelStanceLabels = {
  opportunity: "غلبه فرصت",
  balanced: "متعادل",
  threat: "تهدید بالا",
} as const;

export const porterPressureLabels = {
  low: "فشار کم",
  medium: "فشار متوسط",
  high: "فشار شدید",
} as const;

export type PestelStance = keyof typeof pestelStanceLabels;
export type PorterPressure = keyof typeof porterPressureLabels;

export type FrameworkIndicatorDef = {
  key: string;
  title: string;
  hint: string;
};

export type PestelDimensionKey =
  | "political"
  | "economic"
  | "social"
  | "technological"
  | "environmental"
  | "legal";

export type PorterForceKey =
  | "rivalry"
  | "newEntrantsThreat"
  | "substitutesThreat"
  | "supplierPower"
  | "buyerPower";

export const pestelDimensions = [
  {
    key: "political",
    title: "سیاسی",
    hint: "سیاست‌های دولت، ثبات کلان و ریسک‌های تجارت خارجی",
    indicators: [
      {
        key: "taxTariff",
        title: "سیاست‌های مالیاتی و تعرفه‌ای",
        hint: "اثر مالیات، تعرفه و عوارض بر هزینه و قیمت تمام‌شده",
      },
      {
        key: "governmentStability",
        title: "ثبات و سیاست‌های کلان دولتی",
        hint: "ثبات تصمیم‌گیری دولت و جهت‌گیری سیاست‌های کلان",
      },
      {
        key: "subsidies",
        title: "یارانه‌ها و مشوق‌های دولتی",
        hint: "وجود یا حذف یارانه، تسهیلات و مشوق‌های حمایتی",
      },
      {
        key: "foreignTradeRisk",
        title: "ریسک‌های تجارت خارجی و تحریم‌ها",
        hint: "محدودیت واردات، صادرات و ریسک تحریم",
      },
    ],
  },
  {
    key: "economic",
    title: "اقتصادی",
    hint: "تورم، ارز، قدرت خرید و رشد اقتصادی",
    indicators: [
      {
        key: "inflationFinance",
        title: "نرخ تورم و هزینه تأمین مالی",
        hint: "اثر تورم و نرخ بهره بر هزینه و حاشیه سود",
      },
      {
        key: "fxVolatility",
        title: "نوسان نرخ ارز",
        hint: "اثر نوسان ارز بر تأمین، قیمت‌گذاری و برنامه‌ریزی",
      },
      {
        key: "purchasingPower",
        title: "قدرت خرید و درآمد مخاطبان",
        hint: "توان خرید مشتریان و حساسیت تقاضا به درآمد",
      },
      {
        key: "growthEmployment",
        title: "نرخ رشد اقتصادی و وضعیت اشتغال",
        hint: "رونق یا رکود بازار و وضعیت اشتغال مخاطبان",
      },
    ],
  },
  {
    key: "social",
    title: "اجتماعی-فرهنگی",
    hint: "جمعیت، سبک زندگی، عادت مصرف و رفتار خرید",
    indicators: [
      {
        key: "demographics",
        title: "تغییرات جمعیتی و سنی مخاطبان",
        hint: "تغییر ترکیب سنی، خانوار و اندازه بازار هدف",
      },
      {
        key: "lifestyleValues",
        title: "سبک زندگی و ارزش‌های فرهنگی",
        hint: "ارزش‌ها و سبک زندگی اثرگذار بر پذیرش محصول",
      },
      {
        key: "consumptionHabits",
        title: "عادت‌های مصرفی و نگرش به کیفیت/سلامت",
        hint: "الگوی مصرف و اهمیت کیفیت، سلامت و اصالت",
      },
      {
        key: "customerAwareness",
        title: "سطح آگاهی و رفتار خرید مشتریان",
        hint: "آگاهی مشتری، کانال خرید و شیوه تصمیم‌گیری",
      },
    ],
  },
  {
    key: "technological",
    title: "فناوری",
    hint: "نوآوری، دیجیتالی‌شدن و زیرساخت فروش آنلاین",
    indicators: [
      {
        key: "innovationPace",
        title: "سرعت نوآوری و فناوری‌های نوظهور",
        hint: "شتاب تغییر فناوری در صنعت و نیاز به به‌روزرسانی",
      },
      {
        key: "digitalAutomation",
        title: "دیجیتالی‌شدن و اتوماسیون فرآیندها",
        hint: "فرصت یا فشار خودکارسازی عملیات و بازاریابی",
      },
      {
        key: "digitalInfrastructure",
        title: "زیرساخت‌های دیجیتال و فروش آنلاین",
        hint: "دسترسی به زیرساخت دیجیتال و کانال فروش آنلاین",
      },
      {
        key: "techSubstitution",
        title: "تهدید جایگزینی فناوری‌های فعلی",
        hint: "احتمال منسوخ شدن فناوری یا روش فعلی کسب‌وکار",
      },
    ],
  },
  {
    key: "environmental",
    title: "زیست‌محیطی",
    hint: "اقلیم، انرژی، پسماند و حساسیت محیط‌زیستی",
    indicators: [
      {
        key: "climateSeasonal",
        title: "شرایط اقلیمی و فصلی",
        hint: "اثر فصل، اقلیم و رویدادهای طبیعی بر عرضه و تقاضا",
      },
      {
        key: "energyMaterials",
        title: "دسترسی و پایداری انرژی و مواد اولیه",
        hint: "پایداری تأمین انرژی و مواد اولیه حیاتی",
      },
      {
        key: "wastePackaging",
        title: "مدیریت پسماند و بسته‌بندی پایدار",
        hint: "الزام یا انتظار بازار برای پسماند و بسته‌بندی پایدار",
      },
      {
        key: "ecoSensitivity",
        title: "حساسیت مشتریان به مسائل محیط‌زیستی",
        hint: "اهمیت ملاحظات محیط‌زیستی در انتخاب مشتری",
      },
    ],
  },
  {
    key: "legal",
    title: "قانونی و مقرراتی",
    hint: "کار، مجوز، حمایت مصرف‌کننده و حریم داده",
    indicators: [
      {
        key: "laborInsurance",
        title: "قوانین کار و بیمه",
        hint: "الزامات استخدام، بیمه و هزینه نیروی کار",
      },
      {
        key: "licensesStandards",
        title: "مجوزها و استانداردهای صنفی/بهداشتی",
        hint: "مجوز فعالیت و استانداردهای صنفی یا بهداشتی",
      },
      {
        key: "consumerCompetition",
        title: "قوانین حمایت از مصرف‌کننده و رقابت",
        hint: "حقوق مصرف‌کننده، تبلیغات و قواعد رقابت",
      },
      {
        key: "ipPrivacy",
        title: "مقررات مالکیت فکری و حریم خصوصی داده",
        hint: "حفاظت از برند، محتوا و داده‌های مشتریان",
      },
    ],
  },
] as const;

export const porterForces = [
  {
    key: "rivalry",
    title: "رقابت بین رقبای فعلی",
    hint: "تعداد رقبا، رشد بازار، تمایز و شدت جنگ قیمتی",
    indicators: [
      {
        key: "competitorCount",
        title: "تعداد و اندازه رقبای مستقیم",
        hint: "هرچه رقبا بیشتر و هم‌اندازه‌تر باشند فشار بالاتر است",
      },
      {
        key: "marketGrowth",
        title: "نرخ رشد بازار/صنعت",
        hint: "رشد کند بازار معمولاً رقابت را شدیدتر می‌کند",
      },
      {
        key: "productDifferentiation",
        title: "میزان تمایز محصول یا خدمت",
        hint: "تمایز کم، رقابت را به سمت قیمت می‌برد",
      },
      {
        key: "priceWarFixedCosts",
        title: "شدت جنگ قیمتی و هزینه‌های ثابت بالا",
        hint: "هزینه ثابت بالا و جنگ قیمت فشار رقابتی را زیاد می‌کند",
      },
    ],
  },
  {
    key: "newEntrantsThreat",
    title: "تهدید ورود رقبای جدید",
    hint: "سرمایه ورود، کانال توزیع، وفاداری برند و مجوزها",
    indicators: [
      {
        key: "entryCapital",
        title: "سرمایه اولیه مورد نیاز برای ورود",
        hint: "سرمایه کم برای ورود، تهدید تازه‌وارد را بالا می‌برد",
      },
      {
        key: "distributionAccess",
        title: "دسترسی به کانال‌های توزیع و مکان مناسب",
        hint: "دسترسی آسان به کانال و مکان، ورود را ساده‌تر می‌کند",
      },
      {
        key: "brandLoyalty",
        title: "وفاداری مشتریان به برندهای فعلی",
        hint: "وفاداری کم مشتریان، ورود رقیب را آسان‌تر می‌کند",
      },
      {
        key: "legalBarriers",
        title: "موانع قانونی و مجوزهای ورود",
        hint: "مجوز و مانع قانونی ضعیف، تهدید ورود را بیشتر می‌کند",
      },
    ],
  },
  {
    key: "substitutesThreat",
    title: "تهدید محصولات جایگزین",
    hint: "جایگزین ارزان‌تر، نسبت ارزش، هزینه تغییر و تمایل به آزمون",
    indicators: [
      {
        key: "cheaperEasier",
        title: "در دسترس بودن جایگزین‌های ارزان‌تر یا راحت‌تر",
        hint: "وجود جایگزین در دسترس، فشار جایگزینی را بالا می‌برد",
      },
      {
        key: "priceValue",
        title: "نسبت قیمت به ارزش جایگزین‌ها",
        hint: "ارزش بالاتر جایگزین نسبت به قیمت، تهدید را بیشتر می‌کند",
      },
      {
        key: "switchingCost",
        title: "هزینه تغییر مشتری به جایگزین",
        hint: "هزینه تغییر پایین، تهدید جایگزین را افزایش می‌دهد",
      },
      {
        key: "trialWillingness",
        title: "تمایل مشتریان به امتحان جایگزین‌ها",
        hint: "تمایل بالا به آزمون جایگزین، فشار را زیاد می‌کند",
      },
    ],
  },
  {
    key: "supplierPower",
    title: "قدرت چانه‌زنی تأمین‌کنندگان",
    hint: "تمرکز تأمین، نایابی مواد، هزینه تغییر و نبود جایگزین",
    indicators: [
      {
        key: "supplierConcentration",
        title: "تعداد و انحصاری بودن تأمین‌کنندگان",
        hint: "تأمین‌کننده کم یا انحصاری، قدرت چانه‌زنی را بالا می‌برد",
      },
      {
        key: "scarceInputs",
        title: "نایاب یا حساس بودن مواد اولیه",
        hint: "نایابی یا حساسیت مواد، وابستگی به تأمین‌کننده را زیاد می‌کند",
      },
      {
        key: "supplierSwitchCost",
        title: "هزینه تغییر تأمین‌کننده",
        hint: "هزینه بالای تعویض تأمین‌کننده، قدرت او را بیشتر می‌کند",
      },
      {
        key: "noInputSubstitute",
        title: "نبود جایگزین مناسب برای مواد اولیه",
        hint: "نبود جایگزین مناسب، فشار تأمین را افزایش می‌دهد",
      },
    ],
  },
  {
    key: "buyerPower",
    title: "قدرت چانه‌زنی خریداران",
    hint: "حساسیت قیمت، دسترسی به اطلاعات، هزینه تغییر و تمرکز خرید",
    indicators: [
      {
        key: "priceSensitivity",
        title: "حساسیت قیمتی مشتریان",
        hint: "حساسیت بالای قیمت، قدرت چانه‌زنی خریدار را زیاد می‌کند",
      },
      {
        key: "buyerInformation",
        title: "دسترسی مشتری به اطلاعات و مقایسه سریع",
        hint: "امکان مقایسه سریع، قدرت خریدار را بالا می‌برد",
      },
      {
        key: "buyerSwitchCost",
        title: "هزینه تغییر به رقیب برای مشتری",
        hint: "هزینه تغییر پایین، قدرت خریدار را بیشتر می‌کند",
      },
      {
        key: "buyerConcentration",
        title: "تمرکز و حجم خرید مشتریان",
        hint: "خریداران متمرکز یا پرحجم، قدرت چانه‌زنی بیشتری دارند",
      },
    ],
  },
] as const;

const noteText = z
  .string()
  .trim()
  .max(280, "یادداشت شاخص نباید بیشتر از ۲۸۰ نویسه باشد.");

const summaryText = z
  .string()
  .trim()
  .max(2000, "این متن نباید بیشتر از ۲۰۰۰ نویسه باشد.");

const storedScore = z
  .number()
  .int("امتیاز باید عدد صحیح باشد.")
  .min(1, "حداقل امتیاز ۱ است.")
  .max(5, "حداکثر امتیاز ۵ است.");

export const pestelDirectionSchema = z.enum(pestelDirections);

export const storedPestelIndicatorSchema = z.object({
  score: storedScore,
  direction: pestelDirectionSchema,
  note: noteText.optional(),
});

export const storedPorterIndicatorSchema = z.object({
  score: storedScore,
  note: noteText.optional(),
});

export type StoredPestelIndicator = z.infer<typeof storedPestelIndicatorSchema>;
export type StoredPorterIndicator = z.infer<typeof storedPorterIndicatorSchema>;

function optionalIndicatorRecord<K extends string, T extends z.ZodType>(
  keys: readonly K[],
  schema: T,
) {
  return z
    .object(
      Object.fromEntries(keys.map((key) => [key, schema.optional()])) as {
        [P in K]: z.ZodOptional<T>;
      },
    )
    .partial();
}

export const storedPestelIndicatorsSchema = z.object({
  political: optionalIndicatorRecord(
    pestelDimensions[0].indicators.map((item) => item.key),
    storedPestelIndicatorSchema,
  ).optional(),
  economic: optionalIndicatorRecord(
    pestelDimensions[1].indicators.map((item) => item.key),
    storedPestelIndicatorSchema,
  ).optional(),
  social: optionalIndicatorRecord(
    pestelDimensions[2].indicators.map((item) => item.key),
    storedPestelIndicatorSchema,
  ).optional(),
  technological: optionalIndicatorRecord(
    pestelDimensions[3].indicators.map((item) => item.key),
    storedPestelIndicatorSchema,
  ).optional(),
  environmental: optionalIndicatorRecord(
    pestelDimensions[4].indicators.map((item) => item.key),
    storedPestelIndicatorSchema,
  ).optional(),
  legal: optionalIndicatorRecord(
    pestelDimensions[5].indicators.map((item) => item.key),
    storedPestelIndicatorSchema,
  ).optional(),
});

export const storedPorterIndicatorsSchema = z.object({
  rivalry: optionalIndicatorRecord(
    porterForces[0].indicators.map((item) => item.key),
    storedPorterIndicatorSchema,
  ).optional(),
  newEntrantsThreat: optionalIndicatorRecord(
    porterForces[1].indicators.map((item) => item.key),
    storedPorterIndicatorSchema,
  ).optional(),
  substitutesThreat: optionalIndicatorRecord(
    porterForces[2].indicators.map((item) => item.key),
    storedPorterIndicatorSchema,
  ).optional(),
  supplierPower: optionalIndicatorRecord(
    porterForces[3].indicators.map((item) => item.key),
    storedPorterIndicatorSchema,
  ).optional(),
  buyerPower: optionalIndicatorRecord(
    porterForces[4].indicators.map((item) => item.key),
    storedPorterIndicatorSchema,
  ).optional(),
  summaries: z
    .object({
      rivalry: summaryText.optional(),
      newEntrantsThreat: summaryText.optional(),
      substitutesThreat: summaryText.optional(),
      supplierPower: summaryText.optional(),
      buyerPower: summaryText.optional(),
    })
    .partial()
    .optional(),
});

export type StoredPestelIndicators = z.infer<typeof storedPestelIndicatorsSchema>;
export type StoredPorterIndicators = z.infer<typeof storedPorterIndicatorsSchema>;

const formScore = z
  .number()
  .int("امتیاز باید عدد صحیح باشد.")
  .min(0, "امتیاز نامعتبر است.")
  .max(5, "حداکثر امتیاز ۵ است.");

export const pestelIndicatorFormSchema = z
  .object({
    score: formScore,
    direction: z.union([pestelDirectionSchema, z.literal("")]),
    note: noteText,
  })
  .superRefine((value, ctx) => {
    if (value.score === 0) return;
    if (value.direction === "") {
      ctx.addIssue({
        code: "custom",
        message: "جهت اثر را مشخص کنید: فرصت، خنثی یا تهدید.",
        path: ["direction"],
      });
    }
  });

export const porterIndicatorFormSchema = z.object({
  score: formScore,
  note: noteText,
});

export type PestelIndicatorForm = z.infer<typeof pestelIndicatorFormSchema>;
export type PorterIndicatorForm = z.infer<typeof porterIndicatorFormSchema>;

function formIndicatorRecord<K extends string, T extends z.ZodType>(
  keys: readonly K[],
  schema: T,
) {
  return z.object(
    Object.fromEntries(keys.map((key) => [key, schema])) as { [P in K]: T },
  );
}

export const pestelIndicatorsFormSchema = z.object({
  political: formIndicatorRecord(
    pestelDimensions[0].indicators.map((item) => item.key),
    pestelIndicatorFormSchema,
  ),
  economic: formIndicatorRecord(
    pestelDimensions[1].indicators.map((item) => item.key),
    pestelIndicatorFormSchema,
  ),
  social: formIndicatorRecord(
    pestelDimensions[2].indicators.map((item) => item.key),
    pestelIndicatorFormSchema,
  ),
  technological: formIndicatorRecord(
    pestelDimensions[3].indicators.map((item) => item.key),
    pestelIndicatorFormSchema,
  ),
  environmental: formIndicatorRecord(
    pestelDimensions[4].indicators.map((item) => item.key),
    pestelIndicatorFormSchema,
  ),
  legal: formIndicatorRecord(
    pestelDimensions[5].indicators.map((item) => item.key),
    pestelIndicatorFormSchema,
  ),
});

export const porterIndicatorsFormSchema = z.object({
  rivalry: formIndicatorRecord(
    porterForces[0].indicators.map((item) => item.key),
    porterIndicatorFormSchema,
  ),
  newEntrantsThreat: formIndicatorRecord(
    porterForces[1].indicators.map((item) => item.key),
    porterIndicatorFormSchema,
  ),
  substitutesThreat: formIndicatorRecord(
    porterForces[2].indicators.map((item) => item.key),
    porterIndicatorFormSchema,
  ),
  supplierPower: formIndicatorRecord(
    porterForces[3].indicators.map((item) => item.key),
    porterIndicatorFormSchema,
  ),
  buyerPower: formIndicatorRecord(
    porterForces[4].indicators.map((item) => item.key),
    porterIndicatorFormSchema,
  ),
});

export const porterSummariesFormSchema = z.object({
  rivalry: summaryText,
  newEntrantsThreat: summaryText,
  substitutesThreat: summaryText,
  supplierPower: summaryText,
  buyerPower: summaryText,
});

export type PestelIndicatorsForm = z.infer<typeof pestelIndicatorsFormSchema>;
export type PorterIndicatorsForm = z.infer<typeof porterIndicatorsFormSchema>;
export type PorterSummariesForm = z.infer<typeof porterSummariesFormSchema>;

function emptyPestelIndicator(): PestelIndicatorForm {
  return { score: 0, direction: "", note: "" };
}

function emptyPorterIndicator(): PorterIndicatorForm {
  return { score: 0, note: "" };
}

export function emptyPestelIndicatorsForm(): PestelIndicatorsForm {
  return {
    political: Object.fromEntries(
      pestelDimensions[0].indicators.map((item) => [item.key, emptyPestelIndicator()]),
    ) as PestelIndicatorsForm["political"],
    economic: Object.fromEntries(
      pestelDimensions[1].indicators.map((item) => [item.key, emptyPestelIndicator()]),
    ) as PestelIndicatorsForm["economic"],
    social: Object.fromEntries(
      pestelDimensions[2].indicators.map((item) => [item.key, emptyPestelIndicator()]),
    ) as PestelIndicatorsForm["social"],
    technological: Object.fromEntries(
      pestelDimensions[3].indicators.map((item) => [item.key, emptyPestelIndicator()]),
    ) as PestelIndicatorsForm["technological"],
    environmental: Object.fromEntries(
      pestelDimensions[4].indicators.map((item) => [item.key, emptyPestelIndicator()]),
    ) as PestelIndicatorsForm["environmental"],
    legal: Object.fromEntries(
      pestelDimensions[5].indicators.map((item) => [item.key, emptyPestelIndicator()]),
    ) as PestelIndicatorsForm["legal"],
  };
}

export function emptyPorterIndicatorsForm(): PorterIndicatorsForm {
  return {
    rivalry: Object.fromEntries(
      porterForces[0].indicators.map((item) => [item.key, emptyPorterIndicator()]),
    ) as PorterIndicatorsForm["rivalry"],
    newEntrantsThreat: Object.fromEntries(
      porterForces[1].indicators.map((item) => [item.key, emptyPorterIndicator()]),
    ) as PorterIndicatorsForm["newEntrantsThreat"],
    substitutesThreat: Object.fromEntries(
      porterForces[2].indicators.map((item) => [item.key, emptyPorterIndicator()]),
    ) as PorterIndicatorsForm["substitutesThreat"],
    supplierPower: Object.fromEntries(
      porterForces[3].indicators.map((item) => [item.key, emptyPorterIndicator()]),
    ) as PorterIndicatorsForm["supplierPower"],
    buyerPower: Object.fromEntries(
      porterForces[4].indicators.map((item) => [item.key, emptyPorterIndicator()]),
    ) as PorterIndicatorsForm["buyerPower"],
  };
}

export function emptyPorterSummariesForm(): PorterSummariesForm {
  return {
    rivalry: "",
    newEntrantsThreat: "",
    substitutesThreat: "",
    supplierPower: "",
    buyerPower: "",
  };
}

export function parseStoredPestelIndicators(value: unknown): StoredPestelIndicators | null {
  if (value == null) return null;
  const parsed = storedPestelIndicatorsSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function parseStoredPorterIndicators(value: unknown): StoredPorterIndicators | null {
  if (value == null) return null;
  const parsed = storedPorterIndicatorsSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

function asIndicatorMap<T>(value: object | null | undefined): Record<string, T | undefined> {
  return (value ?? {}) as Record<string, T | undefined>;
}

export function readStoredPestelIndicator(
  stored: StoredPestelIndicators | null | undefined,
  dimension: PestelDimensionKey,
  key: string,
): StoredPestelIndicator | undefined {
  return asIndicatorMap<StoredPestelIndicator>(stored?.[dimension])[key];
}

export function readStoredPorterIndicator(
  stored: StoredPorterIndicators | null | undefined,
  force: PorterForceKey,
  key: string,
): StoredPorterIndicator | undefined {
  return asIndicatorMap<StoredPorterIndicator>(stored?.[force])[key];
}

export function readPestelFormIndicator(
  form: PestelIndicatorsForm,
  dimension: PestelDimensionKey,
  key: string,
): PestelIndicatorForm {
  return (
    asIndicatorMap<PestelIndicatorForm>(form[dimension])[key] ?? {
      score: 0,
      direction: "",
      note: "",
    }
  );
}

export function readPorterFormIndicator(
  form: PorterIndicatorsForm,
  force: PorterForceKey,
  key: string,
): PorterIndicatorForm {
  return (
    asIndicatorMap<PorterIndicatorForm>(form[force])[key] ?? {
      score: 0,
      note: "",
    }
  );
}

function definedScores(values: Array<number | undefined>): number[] {
  return values.filter((value): value is number => typeof value === "number");
}

export function averageScores(scores: readonly number[]): number | null {
  if (scores.length === 0) return null;
  const total = scores.reduce((sum, score) => sum + score, 0);
  return Math.round((total / scores.length) * 10) / 10;
}

export function pestelDimensionScores(
  stored: StoredPestelIndicators | null | undefined,
  dimension: PestelDimensionKey,
): number[] {
  const group = stored?.[dimension];
  if (!group) return [];
  return definedScores(Object.values(group).map((item) => item?.score));
}

export function porterForceScores(
  stored: StoredPorterIndicators | null | undefined,
  force: PorterForceKey,
): number[] {
  const group = stored?.[force];
  if (!group) return [];
  return definedScores(Object.values(group).map((item) => item?.score));
}

export function pestelDimensionAverage(
  stored: StoredPestelIndicators | null | undefined,
  dimension: PestelDimensionKey,
): number | null {
  return averageScores(pestelDimensionScores(stored, dimension));
}

export function porterForceAverage(
  stored: StoredPorterIndicators | null | undefined,
  force: PorterForceKey,
): number | null {
  return averageScores(porterForceScores(stored, force));
}

export function pestelOverallAverage(
  stored: StoredPestelIndicators | null | undefined,
): number | null {
  return averageScores(
    pestelDimensions.flatMap((dimension) => pestelDimensionScores(stored, dimension.key)),
  );
}

export function porterOverallAverage(
  stored: StoredPorterIndicators | null | undefined,
): number | null {
  return averageScores(
    porterForces.flatMap((force) => porterForceScores(stored, force.key)),
  );
}

export function hasFilledPestelIndicators(
  stored: StoredPestelIndicators | null | undefined,
): boolean {
  return pestelOverallAverage(stored) !== null;
}

export function hasFilledPorterIndicators(
  stored: StoredPorterIndicators | null | undefined,
): boolean {
  return porterOverallAverage(stored) !== null;
}

export function pestelDimensionStance(
  stored: StoredPestelIndicators | null | undefined,
  dimension: PestelDimensionKey,
): PestelStance | null {
  const group = stored?.[dimension];
  if (!group) return null;

  let opportunity = 0;
  let threat = 0;
  let scored = 0;

  for (const item of Object.values(group)) {
    if (!item) continue;
    scored += 1;
    if (item.direction === "opportunity") opportunity += item.score;
    if (item.direction === "threat") threat += item.score;
  }

  if (scored === 0) return null;
  if (opportunity > threat) return "opportunity";
  if (threat > opportunity) return "threat";
  return "balanced";
}

export function pestelOverallStance(
  stored: StoredPestelIndicators | null | undefined,
): PestelStance | null {
  if (!hasFilledPestelIndicators(stored)) return null;

  let opportunity = 0;
  let threat = 0;
  for (const dimension of pestelDimensions) {
    const group = stored?.[dimension.key];
    if (!group) continue;
    for (const item of Object.values(group)) {
      if (!item) continue;
      if (item.direction === "opportunity") opportunity += item.score;
      if (item.direction === "threat") threat += item.score;
    }
  }

  if (opportunity > threat) return "opportunity";
  if (threat > opportunity) return "threat";
  return "balanced";
}

export function porterPressureFromAverage(average: number | null): PorterPressure | null {
  if (average === null) return null;
  if (average < 2.5) return "low";
  if (average < 3.5) return "medium";
  return "high";
}

export function porterForcePressure(
  stored: StoredPorterIndicators | null | undefined,
  force: PorterForceKey,
): PorterPressure | null {
  return porterPressureFromAverage(porterForceAverage(stored, force));
}

export function roundForceScore(average: number | null, fallback: number): number {
  if (average === null) return fallback;
  return Math.min(5, Math.max(1, Math.round(average)));
}

export function formatAverageFa(value: number | null): string {
  if (value === null) return "—";
  return value.toLocaleString("fa-IR", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 1,
    maximumFractionDigits: 1,
  });
}

function compactNote(note: string | undefined): string | undefined {
  const trimmed = note?.trim() ?? "";
  return trimmed.length > 0 ? trimmed : undefined;
}

export function compactPestelIndicators(
  form: PestelIndicatorsForm,
): StoredPestelIndicators | null {
  const stored: StoredPestelIndicators = {};

  for (const dimension of pestelDimensions) {
    const group: Record<string, StoredPestelIndicator> = {};
    for (const indicator of dimension.indicators) {
      const value = readPestelFormIndicator(form, dimension.key, indicator.key);
      if (value.score < 1 || value.direction === "") continue;
      const note = compactNote(value.note);
      group[indicator.key] = note
        ? { score: value.score, direction: value.direction, note }
        : { score: value.score, direction: value.direction };
    }
    if (Object.keys(group).length > 0) {
      stored[dimension.key] = group as StoredPestelIndicators[typeof dimension.key];
    }
  }

  return hasFilledPestelIndicators(stored) ? stored : null;
}

export function compactPorterIndicators(
  form: PorterIndicatorsForm,
  summaries: PorterSummariesForm,
): StoredPorterIndicators | null {
  const stored: StoredPorterIndicators = {};

  for (const force of porterForces) {
    const group: Record<string, StoredPorterIndicator> = {};
    for (const indicator of force.indicators) {
      const value = readPorterFormIndicator(form, force.key, indicator.key);
      if (value.score < 1) continue;
      const note = compactNote(value.note);
      group[indicator.key] = note ? { score: value.score, note } : { score: value.score };
    }
    if (Object.keys(group).length > 0) {
      stored[force.key] = group as StoredPorterIndicators[typeof force.key];
    }
  }

  const compactSummaries: NonNullable<StoredPorterIndicators["summaries"]> = {};
  for (const force of porterForces) {
    const summary = compactNote(summaries[force.key]);
    if (summary) compactSummaries[force.key] = summary;
  }
  if (Object.keys(compactSummaries).length > 0) {
    stored.summaries = compactSummaries;
  }

  return hasFilledPorterIndicators(stored) || stored.summaries ? stored : null;
}

export function pestelIndicatorsToForm(
  stored: StoredPestelIndicators | null | undefined,
): PestelIndicatorsForm {
  const form = emptyPestelIndicatorsForm();
  if (!stored) return form;

  for (const dimension of pestelDimensions) {
    const group = stored[dimension.key];
    if (!group) continue;
    for (const indicator of dimension.indicators) {
      const value = readStoredPestelIndicator(stored, dimension.key, indicator.key);
      if (!value) continue;
      (form[dimension.key] as Record<string, PestelIndicatorForm>)[indicator.key] = {
        score: value.score,
        direction: value.direction,
        note: value.note ?? "",
      };
    }
  }

  return form;
}

export function porterIndicatorsToForm(
  stored: StoredPorterIndicators | null | undefined,
): PorterIndicatorsForm {
  const form = emptyPorterIndicatorsForm();
  if (!stored) return form;

  for (const force of porterForces) {
    const group = stored[force.key];
    if (!group) continue;
    for (const indicator of force.indicators) {
      const value = readStoredPorterIndicator(stored, force.key, indicator.key);
      if (!value) continue;
      (form[force.key] as Record<string, PorterIndicatorForm>)[indicator.key] = {
        score: value.score,
        note: value.note ?? "",
      };
    }
  }

  return form;
}

export function porterSummariesToForm(
  stored: StoredPorterIndicators | null | undefined,
): PorterSummariesForm {
  const form = emptyPorterSummariesForm();
  if (!stored?.summaries) return form;
  for (const force of porterForces) {
    form[force.key] = stored.summaries[force.key] ?? "";
  }
  return form;
}

function pestelIndicatorLine(
  title: string,
  item: StoredPestelIndicator | undefined,
): string | null {
  if (!item) return null;
  const note = item.note ? ` — ${item.note}` : "";
  return `${title}: امتیاز ${item.score} از ۵ (${pestelScoreLabels[item.score as 1 | 2 | 3 | 4 | 5]})، جهت ${pestelDirectionLabels[item.direction]}${note}`;
}

function porterIndicatorLine(
  title: string,
  item: StoredPorterIndicator | undefined,
): string | null {
  if (!item) return null;
  const note = item.note ? ` — ${item.note}` : "";
  return `${title}: امتیاز ${item.score} از ۵ (${porterScoreLabels[item.score as 1 | 2 | 3 | 4 | 5]})${note}`;
}

export function summarizePestelIndicators(
  stored: StoredPestelIndicators | null | undefined,
  summaries?: Partial<Record<PestelDimensionKey, string | null | undefined>>,
): string {
  if (!hasFilledPestelIndicators(stored) && !summaries) {
    return "شاخص ساخت‌یافته PESTEL ثبت نشده است.";
  }

  const lines = ["محیط کلان (PESTEL) — شاخص‌های ساخت‌یافته:"];
  const overall = pestelOverallAverage(stored);
  const stance = pestelOverallStance(stored);
  if (overall !== null && stance) {
    lines.push(
      `میانگین کل: ${overall} از ۵ — وضعیت: ${pestelStanceLabels[stance]}`,
    );
  }

  for (const dimension of pestelDimensions) {
    const average = pestelDimensionAverage(stored, dimension.key);
    const dimensionStance = pestelDimensionStance(stored, dimension.key);
    const summary = summaries?.[dimension.key]?.trim() ?? "";
    lines.push(`${dimension.title}:`);
    if (average !== null && dimensionStance) {
      lines.push(
        `میانگین ${average} از ۵ — ${pestelStanceLabels[dimensionStance]}`,
      );
    } else {
      lines.push("شاخص ساخت‌یافته ثبت نشده");
    }
    for (const indicator of dimension.indicators) {
      const line = pestelIndicatorLine(
        indicator.title,
        readStoredPestelIndicator(stored, dimension.key, indicator.key),
      );
      if (line) lines.push(`- ${line}`);
    }
    if (summary) lines.push(`جمع‌بندی: ${summary}`);
  }

  return lines.join("\n");
}

export function summarizePorterIndicators(
  stored: StoredPorterIndicators | null | undefined,
  fallbackScores?: Partial<Record<PorterForceKey, number | null | undefined>>,
): string {
  if (!hasFilledPorterIndicators(stored) && !fallbackScores) {
    return "شاخص ساخت‌یافته پنج نیروی پورتر ثبت نشده است.";
  }

  const lines = ["محیط میانی / رقابتی (۵ نیروی پورتر) — شاخص‌های ساخت‌یافته:"];
  const overall = porterOverallAverage(stored);
  const pressure = porterPressureFromAverage(overall);
  if (overall !== null && pressure) {
    lines.push(
      `میانگین کل: ${overall} از ۵ — ${porterPressureLabels[pressure]}`,
    );
  }

  for (const force of porterForces) {
    const average = porterForceAverage(stored, force.key);
    const forcePressure = porterPressureFromAverage(average);
    const summary = stored?.summaries?.[force.key]?.trim() ?? "";
    const fallback = fallbackScores?.[force.key];
    lines.push(`${force.title}:`);
    if (average !== null && forcePressure) {
      lines.push(`میانگین ${average} از ۵ — ${porterPressureLabels[forcePressure]}`);
    } else if (typeof fallback === "number") {
      lines.push(`امتیاز کلی قبلی: ${fallback} از ۵`);
    } else {
      lines.push("شاخص ساخت‌یافته ثبت نشده");
    }
    for (const indicator of force.indicators) {
      const line = porterIndicatorLine(
        indicator.title,
        readStoredPorterIndicator(stored, force.key, indicator.key),
      );
      if (line) lines.push(`- ${line}`);
    }
    if (summary) lines.push(`جمع‌بندی: ${summary}`);
  }

  return lines.join("\n");
}

export function pestelFilledFromText(
  values: Array<string | null | undefined>,
): boolean {
  return values.some((value) => (value?.trim() ?? "").length > 0);
}

type StrategyJson =
  | string
  | number
  | boolean
  | null
  | StrategyJson[]
  | { [key: string]: StrategyJson };

export function indicatorsToJson(
  value: StoredPestelIndicators | StoredPorterIndicators | null,
): StrategyJson {
  return value === null ? null : (JSON.parse(JSON.stringify(value)) as StrategyJson);
}
