import type { SavedMarketingGoal } from "@/lib/marketing-goal-schema";

export const FUNNEL_STAGES = [
  {
    id: "awareness",
    name: "آگاهی",
    nameEn: "Awareness",
    summary: "دیده شدن برند و ورود مخاطب تازه",
    color: "slate",
    keywords: [
      "آگاهی",
      "برند",
      "دیده شدن",
      "بازدید",
      "بازدیدکننده",
      "ایمپرشن",
      "ترافیک",
      "معرفی",
      "شناخته",
      "awareness",
      "impression",
      "reach",
      "سئو",
      "seo",
      "وایرال",
      "تبلیغات نمایشی",
    ],
  },
  {
    id: "interest",
    name: "علاقه",
    nameEn: "Interest",
    summary: "درگیر شدن مخاطب با محتوا و پیام",
    color: "cyan",
    keywords: [
      "علاقه",
      "تعامل",
      "لایک",
      "دنبال‌کننده",
      "دنبال کننده",
      "فالوور",
      "خبرنامه",
      "اشتراک‌گذاری",
      "اشتراک گذاری",
      "engagement",
      "interest",
      "نرخ کلیک",
      "ctr",
      "درگیری",
    ],
  },
  {
    id: "consideration",
    name: "بررسی",
    nameEn: "Consideration",
    summary: "مقایسه گزینه‌ها و ساختن سرنخ",
    color: "blue",
    keywords: [
      "بررسی",
      "مقایسه",
      "سرنخ",
      "لید",
      "دانلود",
      "وبینار",
      "مشاوره",
      "consideration",
      "lead",
      "راهنمای خرید",
      "مطالعه محصول",
    ],
  },
  {
    id: "intent",
    name: "قصد",
    nameEn: "Intent",
    summary: "تمایل مشخص به خرید یا دریافت قیمت",
    color: "violet",
    keywords: [
      "قصد خرید",
      "قصد",
      "سبد خرید",
      "سبد",
      "پیش‌فاکتور",
      "پیش فاکتور",
      "استعلام",
      "درخواست قیمت",
      "intent",
      "تخفیف",
      "کوپن",
      "پیشنهاد قیمت",
    ],
  },
  {
    id: "evaluation",
    name: "ارزیابی",
    nameEn: "Evaluation",
    summary: "سنجیدن پیشنهاد پیش از تصمیم نهایی",
    color: "amber",
    keywords: [
      "ارزیابی",
      "دمو",
      "نسخه آزمایشی",
      "آزمایشی",
      "تریال",
      "مذاکره",
      "پایلوت",
      "evaluation",
      "trial",
      "demo",
      "نمونه محصول",
      "جلسه فروش",
    ],
  },
  {
    id: "purchase",
    name: "خرید",
    nameEn: "Purchase",
    summary: "تبدیل به سفارش، قرارداد یا درآمد",
    color: "emerald",
    keywords: [
      "خرید",
      "فروش",
      "درآمد",
      "سفارش",
      "نرخ تبدیل",
      "تبدیل به مشتری",
      "مشتری جدید",
      "purchase",
      "revenue",
      "قرارداد",
      "پرداخت",
      "فاکتور",
      "بستن معامله",
      "gmv",
    ],
  },
] as const;

export type FunnelStageId = (typeof FUNNEL_STAGES)[number]["id"];

export type ClassifiedGoal = SavedMarketingGoal & {
  stageId: FunnelStageId;
  matchedKeywords: string[];
};

export type FunnelStageSnapshot = (typeof FUNNEL_STAGES)[number] & {
  goals: ClassifiedGoal[];
  count: number;
  share: number;
  retention: number | null;
};

const DEFAULT_STAGE_ID: FunnelStageId = "consideration";

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function classifyGoal(goal: SavedMarketingGoal): ClassifiedGoal {
  const text = normalize(`${goal.target} ${goal.metric}`);
  let bestId: FunnelStageId = DEFAULT_STAGE_ID;
  let bestScore = 0;
  let bestIndex = FUNNEL_STAGES.findIndex((stage) => stage.id === DEFAULT_STAGE_ID);
  const matchedByStage = new Map<FunnelStageId, string[]>();

  FUNNEL_STAGES.forEach((stage, index) => {
    const matched: string[] = [];
    let score = 0;
    const names = [stage.name, stage.nameEn, stage.id];
    for (const name of names) {
      if (text.includes(normalize(name))) {
        matched.push(name);
        score += 40 + name.length;
      }
    }
    for (const keyword of stage.keywords) {
      const needle = normalize(keyword);
      if (needle.length > 0 && text.includes(needle)) {
        matched.push(keyword);
        score += needle.length;
      }
    }
    matchedByStage.set(stage.id, uniqueKeywords(matched));
    if (score > bestScore || (score > 0 && score === bestScore && index > bestIndex)) {
      bestId = stage.id;
      bestScore = score;
      bestIndex = index;
    }
  });

  return {
    ...goal,
    stageId: bestId,
    matchedKeywords: bestScore > 0 ? (matchedByStage.get(bestId) ?? []) : [],
  };
}

function uniqueKeywords(keywords: string[]): string[] {
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const keyword of keywords) {
    const key = normalize(keyword);
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(keyword);
  }
  return unique;
}

export function buildSalesFunnel(goals: SavedMarketingGoal[]): FunnelStageSnapshot[] {
  const classified = goals.map(classifyGoal);
  const counts = FUNNEL_STAGES.map(
    (stage) => classified.filter((goal) => goal.stageId === stage.id).length,
  );

  return FUNNEL_STAGES.map((stage, index) => {
    const stageGoals = classified.filter((goal) => goal.stageId === stage.id);
    const previous = index === 0 ? null : counts[index - 1];
    return {
      ...stage,
      goals: stageGoals,
      count: stageGoals.length,
      share: goals.length === 0 ? 0 : (stageGoals.length / goals.length) * 100,
      retention: previous === null || previous === 0 ? null : (stageGoals.length / previous) * 100,
    };
  });
}
