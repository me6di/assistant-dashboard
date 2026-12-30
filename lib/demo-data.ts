import {
  parseUtcDate,
  utcCalendarFromToday,
  utcDateFromToday,
  utcInstantFromToday,
} from "@/lib/dates";
import {
  calculateCampaignFinance,
  calculateFeasibilityMetrics,
  type FeasibilityStatus,
} from "@/lib/finance";
import {
  parseStoredMicroData,
  type StoredMicroData,
} from "@/lib/micro-framework";
import {
  indicatorsToJson,
  porterForceAverage,
  roundForceScore,
  storedPestelIndicatorsSchema,
  storedPorterIndicatorsSchema,
  type StoredPestelIndicators,
  type StoredPorterIndicators,
} from "@/lib/strategy-frameworks";
import {
  calculateSpace,
  ieCell,
  parseStoredStrategyData,
  resolveIeScores,
  strategyDataToJson,
  type StoredStrategyData,
} from "@/lib/strategy-module-framework";
import type { CampaignStatus } from "@/lib/campaign-schema";
import type { SurveyQuestionType, SurveyStatus } from "@/lib/survey-schema";

export const DEMO_COMPANY_NAME = "کافه و برشته‌کاری سپیدار";
export const DEMO_COMPANY_INDUSTRY = "کافه و برشته‌کاری قهوه";

export type DemoCompany = {
  name: string;
  industry: string;
};

export type DemoMacroProfile = {
  political: string;
  economic: string;
  social: string;
  technological: string;
  environmental: string;
  legal: string;
  indicators: StoredPestelIndicators;
};

export type DemoMesoProfile = {
  rivalry: number;
  newEntrantsThreat: number;
  substitutesThreat: number;
  buyerPower: number;
  supplierPower: number;
  indicators: StoredPorterIndicators;
};

export type DemoMicroProfile = {
  product: string;
  price: string;
  place: string;
  promotion: string;
  people: string;
  process: string;
  physicalEvidence: string;
  structuredData: StoredMicroData;
};

export type DemoGoal = {
  smartGoal: string;
  metric: string;
  targetValue: string;
  deadline: Date;
};

export type DemoCampaign = {
  name: string;
  targetAudience: string;
  budget: string;
  startDate: Date;
  endDate: Date;
  status: CampaignStatus;
  promotionalTools: string[];
  actualSpend: string | null;
  actualRevenue: string | null;
  leadsCount: number | null;
  conversionsCount: number | null;
};

export type DemoSurveyQuestion = {
  prompt: string;
  type: SurveyQuestionType;
  options: string[];
  order: number;
};

export type DemoSurveyResponse = {
  createdAt: Date;
  answers: Array<{ order: number; value: string }>;
};

export type DemoSurvey = {
  title: string;
  description: string;
  status: SurveyStatus;
  expiresAt: Date | null;
  questions: DemoSurveyQuestion[];
  responses: DemoSurveyResponse[];
};

export type DemoFeasibilityStudy = {
  title: string;
  description: string;
  fixedCosts: string;
  variableCostPerUnit: string;
  sellingPricePerUnit: string;
  expectedMonthlyUnits: number;
  initialInvestment: string;
  expectedStatus: FeasibilityStatus;
};

export type DemoDataset = {
  company: DemoCompany;
  macro: DemoMacroProfile;
  meso: DemoMesoProfile;
  micro: DemoMicroProfile;
  strategy: StoredStrategyData;
  goals: DemoGoal[];
  campaigns: DemoCampaign[];
  surveys: DemoSurvey[];
  studies: DemoFeasibilityStudy[];
};

const likertQuality = ["خیلی ضعیف", "ضعیف", "متوسط", "خوب", "عالی"] as const;
const likertWait = ["خیلی طولانی", "طولانی", "قابل قبول", "کوتاه", "خیلی کوتاه"] as const;

function requireUtcDate(isoDate: string): Date {
  const date = parseUtcDate(isoDate);
  if (!date) {
    throw new Error("تاریخ نمونه معتبر نیست.");
  }
  return date;
}

function money(value: number): string {
  return String(value);
}

function pestelIndicators(now: Date): StoredPestelIndicators {
  const researchedAt = now.toISOString();
  const stored: StoredPestelIndicators = {
    macroContext: {
      country: "ایران",
      industry: "کافه و برشته‌کاری قهوه",
    },
    political: {
      foreign_trade_risks: {
        level: 2,
        note: "ترخیص دانه سبز با تأخیر گمرکی همراه است و موجودی ایمنی شش‌هفته‌ای لازم دارد.",
        sourceType: "manual",
        sourceNote: "تجربه خرید فصلی مدیر کارگاه.",
        updatedAtUtc: researchedAt,
      },
      tariffs: {
        level: 2,
        note: "تعرفه واردات دانه و ماشین برشته‌کاری هزینه تمام‌شده هر کیلو را بالا نگه داشته است.",
        sourceType: "web_report",
        sourceUrls: ["https://www.irica.gov.ir/"],
        sourceNote: "تعرفه و رویه گمرکی اعلام‌شده برای واردات مواد اولیه.",
        updatedAtUtc: researchedAt,
      },
      government_subsidies: {
        level: 2,
        note: "یارانه انرژی برای کارگاه برشته‌کاری ناپایدار است و قبض گاز در زمستان جهش می‌کند.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
    },
    economic: {
      inflation_rate: {
        level: 1,
        note: "تورم بالای ۵۰ درصد فاصله به‌روزرسانی منو را به کمتر از یک ماه رسانده است.",
        sourceType: "ai_research",
        sourceNote: "دیپ ریسرچ تورم مصرف‌کننده ایران برای صنعت کافه.",
        updatedAtUtc: researchedAt,
      },
      exchange_rates: {
        level: 2,
        note: "نوسان ارز قیمت دانه اتیوپی و برزیل را در هر محموله جابه‌جا می‌کند.",
        sourceType: "ai_research",
        sourceUrls: ["https://www.cbi.ir/"],
        sourceNote: "روند نرخ ارز رسمی و آزاد مرتبط با واردات دانه.",
        updatedAtUtc: researchedAt,
      },
      disposable_income: {
        level: 2,
        note: "مشتری وفادار هنوز می‌خرد، اما تعداد شات اضافه و شیرینی کنار قهوه کم شده است.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
    },
    social: {
      lifestyle_consumption: {
        level: 4,
        note: "فرهنگ کافه‌نشینی در محله‌های مرکزی تهران رشد کرده و قرار کاری روی میز کافه عادی شده است.",
        sourceType: "web_report",
        sourceUrls: ["https://www.amar.org.ir/"],
        sourceNote: "گزارش الگوی مصرف شهری و خدمات خوراکی.",
        updatedAtUtc: researchedAt,
      },
      health_work_attitudes: {
        level: 4,
        note: "بخشی از مشتری‌ها خاستگاه دانه، تاریخ برشته‌کاری و گزینه کم‌قند را جدی می‌پرسند.",
      },
      education_awareness: {
        level: 4,
        note: "مخاطب اینستاگرام قیمت و نت طعمی را قبل از آمدن با دو کافه دیگر مقایسه می‌کند.",
      },
    },
    technological: {
      digital_ecommerce_infra: {
        level: 4,
        note: "سفارش آنلاین دانه و نوشیدنی از سایت و اسنپ‌فود سهم رو به رشدی از فروش دارد.",
      },
      ict_connectivity: {
        level: 3,
        note: "پرداخت آنلاین پایدار است، اما قطعی گاه‌به‌گاه اینترنت صندوق را کند می‌کند.",
      },
      production_automation: {
        level: 2,
        note: "موجودی دانه و برنامه برشته‌کاری هنوز در دفتر و فایل جدا ثبت می‌شود.",
      },
    },
    environmental: {
      energy_renewables: {
        level: 2,
        note: "هزینه گاز رستر و برق دستگاه اسپرسو حاشیه نوشیدنی گرم را فشرده کرده است.",
      },
      waste_recycling: {
        level: 3,
        note: "پاکت سوپاپ‌دار و لیوان بیرون‌بر هزینه دارد، اما هنوز قابل مدیریت است.",
      },
      weather_seasonality: {
        level: 3,
        note: "تابستان فروش نوشیدنی سرد را بالا می‌برد و زمستان مصرف اسپرسو و دمنوش را.",
      },
    },
    legal: {
      labor_laws: {
        level: 2,
        note: "حداقل دستمزد و بیمه باریستا و کمک‌کار رستری هر سال بودجه نیرو را جابه‌جا می‌کند.",
      },
      industry_licensing_regs: {
        level: 2,
        note: "تمدید پروانه بهداشت و بازدید کارگاه برشته‌کاری زمان‌بر و وابسته به رفع نقص جزئی است.",
      },
      consumer_protection_laws: {
        level: 3,
        note: "برچسب قیمت و تاریخ انقضای بسته باید دقیق باشد تا ریسک تعزیرات کنترل شود.",
      },
    },
  };

  const parsed = storedPestelIndicatorsSchema.safeParse(stored);
  if (!parsed.success) {
    throw new Error("شاخص‌های PESTEL نمونه معتبر نیست.");
  }
  return parsed.data;
}

function porterIndicators(now: Date): StoredPorterIndicators {
  const researchedAt = now.toISOString();
  const stored: StoredPorterIndicators = {
    rivalry: {
      rival_count_size_balance: {
        score: 5,
        note: "در شعاع دو کیلومتری بیش از دوازده کافه تخصصی و دو رستری فعال هستند.",
        sourceType: "manual",
        sourceNote: "شمارش میدانی مدیر کافه در محله یوسف‌آباد.",
        updatedAtUtc: researchedAt,
      },
      buyer_demand_growth: {
        score: 3,
        note: "بازار کافه هنوز رشد دارد، اما رشد با تورم و افت قدرت خرید کند شده است.",
        sourceType: "ai_research",
        sourceNote: "دیپ ریسرچ رشد تقاضای کافه تخصصی در تهران.",
        updatedAtUtc: researchedAt,
      },
      product_differentiation_loyalty: {
        score: 4,
        note: "بسیاری از کافه‌ها منوی مشابه لاته و کلدبرو دارند و تمایز سخت دیده می‌شود.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
      buyer_switching_costs_rivalry: {
        score: 4,
        note: "مشتری برای تنوع به‌راحتی کافه عوض می‌کند و هزینه تغییر برند پایین است.",
      },
      high_fixed_storage_costs: {
        score: 4,
        note: "اجاره، حقوق باریستا و نگهداری دانه هزینه ثابت را بالا نگه داشته است.",
        sourceType: "web_report",
        sourceUrls: ["https://www.amar.org.ir/"],
        sourceNote: "گزارش هزینه خدمات خوراکی و اجاره فضای تجاری شهری.",
        updatedAtUtc: researchedAt,
      },
      aggressive_competitive_moves: {
        score: 4,
        note: "چند رقیب با تخفیف صبحگاهی و تبلیغ اینستاگرامی جنگ پیشنهاد راه انداخته‌اند.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
    },
    newEntrantsThreat: {
      capital_specialized_resource_reqs: {
        score: 3,
        note: "کافه کوچک با سرمایه متوسط باز می‌شود، اما رستری استاندارد سرمایه بیشتری می‌خواهد.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
      distribution_location_access: {
        score: 4,
        note: "پیدا کردن ملک پرتردد سخت است، ولی فروش آنلاین ورود برند تازه را آسان کرده است.",
        sourceType: "ai_research",
        sourceNote: "دیپ ریسرچ دسترسی کانال فروش کافه و دانه در تهران.",
        updatedAtUtc: researchedAt,
      },
      incumbent_brand_loyalty: {
        score: 3,
        note: "مشتری قهوه تخصصی تا حدی وفادار است، اما برای تنوع به‌راحتی کافه عوض می‌کند.",
      },
      regulatory_licensing_barriers: {
        score: 3,
        note: "مجوز بهداشت لازم است، اما مانع ورود جدی برای رقیب تازه‌کار محسوب نمی‌شود.",
        sourceType: "web_report",
        sourceUrls: ["https://www.fda.gov.ir/"],
        sourceNote: "الزام پروانه بهداشت برای واحدهای تهیه و عرضه مواد غذایی.",
        updatedAtUtc: researchedAt,
      },
      tariffs_trade_restrictions: {
        score: 2,
        note: "تعرفه و محدودیت واردات دانه، ورود برند خارجی آماده را کند کرده است.",
        sourceType: "web_report",
        sourceUrls: ["https://www.irica.gov.ir/"],
        sourceNote: "رویه گمرکی واردات دانه سبز و کالای وابسته.",
        updatedAtUtc: researchedAt,
      },
    },
    substitutesThreat: {
      substitute_availability: {
        score: 4,
        note: "قهوه فوری، نسکافه خانگی و چای ارزان همیشه در دسترس مشتری هستند.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
      substitute_price_attractiveness: {
        score: 4,
        note: "با تورم، فاصله قیمت یک لاته با نوشیدنی خانگی برای مشتری حساس‌تر شده است.",
        sourceType: "ai_research",
        sourceNote: "دیپ ریسرچ فاصله قیمت نوشیدنی کافه و جایگزین خانگی.",
        updatedAtUtc: researchedAt,
      },
      substitute_switching_costs: {
        score: 5,
        note: "عوض کردن کافه یا برند دانه هزینه خاصی ندارد و فقط عادت طعمی است.",
      },
      substitute_user_comfort: {
        score: 4,
        note: "مخاطب جوان مرتب کافه و برند دانه جدید را در اینستاگرام امتحان می‌کند.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
    },
    supplierPower: {
      supplier_concentration: {
        score: 4,
        note: "واردکننده دانه سبز باکیفیت کم است و چند تأمین‌کننده اصلی بازار را در دست دارند.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
      input_shortage_scarcity: {
        score: 5,
        note: "دانه تخصصی وابسته به واردات است و کمبود محموله بلافاصله منو را محدود می‌کند.",
        sourceType: "ai_research",
        sourceUrls: ["https://www.cbi.ir/"],
        sourceNote: "محدودیت ارزی و اثر آن بر واردات دانه سبز.",
        updatedAtUtc: researchedAt,
      },
      supplier_switching_costs: {
        score: 4,
        note: "تعویض تأمین‌کننده یعنی تغییر پروفایل برشته و ریسک نارضایتی مشتری ثابت.",
      },
      substitute_inputs_availability: {
        score: 4,
        note: "جایگزین داخلی برای عربیکای تخصصی محدود است و کیفیت فنجان افت می‌کند.",
        sourceType: "web_report",
        sourceUrls: ["https://www.irica.gov.ir/"],
        sourceNote: "وابستگی تأمین دانه تخصصی به واردات.",
        updatedAtUtc: researchedAt,
      },
    },
    buyerPower: {
      buyer_information_price_sensitivity: {
        score: 5,
        note: "مشتری بعد از هر افزایش قیمت، حجم سفارش را کم می‌کند و منو را در اینستاگرام مقایسه می‌کند.",
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
      buyer_switching_costs: {
        score: 4,
        note: "رفتن به کافه یا فروشگاه آنلاین دیگر تقریباً هزینه‌ای برای مشتری ندارد.",
        sourceType: "ai_research",
        sourceNote: "دیپ ریسرچ هزینه تغییر برند در بازار کافه تهران.",
        updatedAtUtc: researchedAt,
      },
      buyer_concentration_volume: {
        score: 2,
        note: "فروش عمدتاً خرد است؛ فقط چند کافه همکار خرید عمده ماهانه دارند.",
      },
      weak_buyer_demand: {
        score: 3,
        note: "تقاضا هنوز هست، اما مشتری برای خرید روزانه محتاط‌تر از فصل قبل شده است.",
        sourceType: "web_report",
        sourceUrls: ["https://www.amar.org.ir/"],
        sourceNote: "گزارش الگوی مصرف شهری و خدمات خوراکی.",
        updatedAtUtc: researchedAt,
      },
    },
    summaries: {
      rivalry:
        "رقابت کافه‌های تخصصی در محله شدید است و هزینه ثابت بالا، جنگ تخفیف را محتمل می‌کند.",
      newEntrantsThreat:
        "ورود کافه تازه نسبتاً آسان است؛ مزیت سپیدار در رستری داخلی و کیفیت ثابت فنجان است.",
      substitutesThreat:
        "قهوه خانگی و نوشیدنی ارزان جایگزین جدی هستند، مخصوصاً وقتی قدرت خرید افت می‌کند.",
      supplierPower:
        "تأمین‌کننده دانه سبز قدرت بالایی دارد چون واردات متمرکز و وابسته به ارز است.",
      buyerPower:
        "خریدار نهایی حساس به قیمت است و به‌راحتی برند را عوض می‌کند؛ عمده‌فروشی هنوز محدود است.",
    },
  };

  const parsed = storedPorterIndicatorsSchema.safeParse(stored);
  if (!parsed.success) {
    throw new Error("شاخص‌های پورتر نمونه معتبر نیست.");
  }
  return parsed.data;
}

function microStructuredData(now: Date): StoredMicroData {
  const researchedAt = now.toISOString();
  const stored: StoredMicroData = {
    microContext: {
      country: "ایران",
      industry: "کافه و برشته‌کاری قهوه",
    },
    questions: {
      customers: {
        buyer_mix_count: {
          level: 4,
          answer:
            "حدود ۶۵ درصد فروش از مراجعان ثابت محله و کارمندان اطراف است. خریداران خانگی دانه ۲۵۰ گرمی نزدیک ۳۰ درصد و کافه‌های همکار حدود ۵ درصد حجم را می‌سازند.",
          sourceType: "manual",
          sourceNote: "شمارش صندوق و سفارش سایت در سه ماه اخیر.",
          updatedAtUtc: researchedAt,
        },
        purchase_criteria: {
          level: 4,
          answer:
            "مشتری اول طعم ثابت فنجان و تاریخ رست را می‌پرسد، بعد سرعت سرو صبح و در آخر قیمت نوشیدنی سرد را مقایسه می‌کند.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
        target_persona: {
          level: 3,
          answer:
            "پرسونای اصلی کارمند ۲۵ تا ۴۰ ساله یوسف‌آباد است که صبح اسپرسو می‌گیرد و آخر هفته بسته دانه برای خانه می‌خرد. پرسونای دوم دانشجوی حساس به قیمت نوشیدنی سرد است.",
          sourceType: "ai_research",
          sourceNote: "دیپ ریسرچ پرسونای کافه تخصصی تهران.",
          updatedAtUtc: researchedAt,
        },
      },
      competitors: {
        competitor_identification: {
          level: 3,
          answer:
            "در شعاع دو کیلومتری بیش از دوازده کافه تخصصی فعال‌اند. دو رستری محلی بیشترین سهم دانه خانگی محله را دارند.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
        competitor_brand_power: {
          level: 3,
          answer:
            "برندهای زنجیره‌ای آگاهی بالاتری دارند، اما مشتری محلی برای کیفیت فنجان هنوز رستری کوچک را امتحان می‌کند.",
          sourceType: "web_report",
          sourceUrls: ["https://www.amar.org.ir/"],
          sourceNote: "الگوی مصرف خدمات خوراکی شهری.",
          updatedAtUtc: researchedAt,
        },
      },
      product: {
        expected_priority_features: {
          level: 4,
          answer:
            "مشتری طعم شیرین و تمیز اسپرسو، تاریخ رست خوانا و گزینه شیر گیاهی را اولویت می‌داند. حجم لیوان برای نوشیدنی سرد هم مهم شده است.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
        packaging_importance: {
          level: 4,
          answer:
            "پاکت سوپاپ‌دار با برچسب خاستگاه برای خرید خانگی ضروری است. کافه‌های همکار بسته یک کیلویی با تاریخ رست می‌خواهند.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
      },
      pricing: {
        price_elasticity_segments: {
          level: 2,
          answer:
            "مشتری روزانه بعد از هر اصلاح منو حجم سفارش را کم می‌کند. خریدار دانه خانگی حساسیت کمتری دارد اگر تاریخ رست تازه باشد.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
      },
      branding: {
        aided_unaided_top_of_mind: {
          level: 3,
          answer:
            "در محله، نام سپیدار با کمک به یاد می‌آید، اما اولین برند ذهن هنوز برای بسیاری یکی از کافه‌های زنجیره‌ای است.",
          sourceType: "ai_research",
          sourceNote: "دیپ ریسرچ آگاهی برند کافه در تهران.",
          updatedAtUtc: researchedAt,
        },
      },
    },
    indicators: {
      market_customer: {
        som_market: {
          value: "حدود ۱٫۸ درصد فروش کافه تخصصی محدوده مرکزی تهران",
          level: 3,
          note: "سهم محلی بالاتر از سهم شهری است و هنوز جای رشد در فروش دانه خانگی هست.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
        market_share: {
          value: "سهم محلی تقریبی ۴ درصد در شعاع دو کیلومتری",
          level: 3,
          note: "رقابت محله شدید است و سهم با کیفیت ثابت فنجان حفظ شده است.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
        customer_satisfaction: {
          value: "۴٫۳ از ۵ در نظرسنجی داخلی",
          level: 4,
          note: "رضایت از طعم بالاست، اما صف صبح امتیاز را پایین می‌آورد.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
        rfm: {
          value: "مشتری وفادار: خرید کمتر از ۷ روز، بیش از ۸ بار در ماه، میانگین سبد ۲۱۰ هزار تومان",
          level: 4,
          note: "گروه پربسامد صبحگاهی بیشترین ارزش مالی را دارد و به صف حساس است.",
          sourceType: "manual",
          sourceNote: "خروجی صندوق و باشگاه پیامکی.",
          updatedAtUtc: researchedAt,
        },
        aarrr: {
          value: "جذب اینستاگرام قوی، فعال‌سازی سفارش اول متوسط، نگهداری باشگاه پیامکی قابل قبول",
          level: 3,
          note: "گلوگاه فعلی تبدیل بازدید منو به خرید دانه خانگی است.",
          sourceType: "ai_research",
          updatedAtUtc: researchedAt,
        },
      },
      retail_audit: {
        osa: {
          value: "۹۲ درصد موجودی قابل مشاهده دانه روی قفسه کافه",
          level: 4,
          note: "کمبود معمولاً مربوط به یک خاستگاه فصلی است نه کل سبد.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
        rrp: {
          value: "بسته ۲۵۰ گرمی بین ۴۸۰ تا ۵۶۰ هزار تومان",
          level: 3,
          note: "قیمت توصیه‌شده با هزینه محموله ماهانه بازنگری می‌شود.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
      },
    },
    models: {
      four_p_four_c: {
        enabled: true,
        fields: {
          product: "اسپرسو، فیلتر، کلدبرو و بسته ۲۵۰ گرمی با تاریخ رست",
          customerNeed: "فنجان ثابت، سرو سریع صبح و دانه تازه برای خانه",
          price: "اسپرسو از ۱۲۸ هزار تومان و بسته ۲۵۰ گرمی از ۴۸۰ هزار تومان",
          customerCost: "هزینه روزانه نوشیدنی به‌علاوه زمان انتظار صف صبح",
          place: "شعبه یوسف‌آباد، سایت و ارسال پیک در محدوده مرکزی",
          convenience: "سفارش حضوری سریع و دریافت بسته تا عصر روز بعد",
          promotion: "اینستاگرام رست هفته و پیامک باشگاه مشتریان",
          communication: "توضیح نت طعمی و تاریخ رست به‌جای تخفیف دائمی",
        },
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
      swot: {
        enabled: true,
        fields: {
          strengths: "رستری داخلی، تاریخ رست شفاف و کیفیت ثابت فنجان",
          weaknesses: "صف صبح، موجودی دستی و وابستگی به یک شعبه",
          opportunities: "رشد خرید دانه خانگی و سفارش آنلاین در محدوده مرکزی",
          threats: "تورم، حساسیت قیمت نوشیدنی سرد و ورود کافه‌های تازه",
        },
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
      product_layers_fab_kano: {
        enabled: true,
        fields: {
          core: "قهوه تازه با عصاره‌گیری پایدار",
          expected: "تاریخ رست، طعم ثابت و سرو تمیز",
          augmented: "باشگاه پیامکی و پیشنهاد دانه مناسب ذائقه",
          feature: "برشته‌کاری داخلی در کارگاه یوسف‌آباد",
          advantage: "فاصله کوتاه میان رست و فنجان یا پاکت",
          benefit: "طعم شیرین‌تر و اطمینان از تازگی",
          threshold: "بهداشت، دمای مناسب و قیمت خوانا",
          performance: "سرعت سرو و ثبات عصاره میان شیفت‌ها",
          excitement: "معرفی خاستگاه فصلی و کارگاه آموزشی کوتاه",
        },
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
      van_westendorp: {
        enabled: true,
        fields: {
          tooCheap: 90000,
          cheap: 128000,
          expensive: 185000,
          tooExpensive: 230000,
        },
        sourceType: "manual",
        sourceNote: "برداشت مدیر از گفت‌وگوی صندوق درباره قیمت لاته و کلدبرو.",
        updatedAtUtc: researchedAt,
      },
      positioning: {
        enabled: true,
        fields: {
          demographic: "کارمند و ساکن ۲۵ تا ۴۰ ساله با قدرت خرید متوسط رو به بالا",
          geographic: "یوسف‌آباد و محدوده مرکزی تهران",
          psychographic: "علاقه‌مند به طعم تمیز و خرید آگاهانه دانه",
          behavioral: "مراجعه صبحگاهی تکراری و خرید ماهانه بسته خانگی",
          ourPriceScore: 6,
          ourQualityScore: 8,
          competitors: [
            { name: "کافه زنجیره‌ای نزدیک", priceScore: 7, qualityScore: 6 },
            { name: "رستری محلی رقیب", priceScore: 5, qualityScore: 7 },
          ],
        },
        sourceType: "manual",
        updatedAtUtc: researchedAt,
      },
    },
  };

  const parsed = parseStoredMicroData(stored);
  if (!parsed) {
    throw new Error("داده ساخت‌یافته محیط خرد نمونه معتبر نیست.");
  }
  return parsed;
}

function publishedSurveyResponses(now: Date): DemoSurveyResponse[] {
  return [
    {
      createdAt: utcInstantFromToday(-12, 8, now),
      answers: [
        { order: 1, value: "تقریباً هر روز" },
        { order: 2, value: "عالی" },
        { order: 3, value: "خیلی طولانی" },
        { order: 4, value: "سرعت سرو در ساعت شلوغ صبح" },
        {
          order: 5,
          value:
            "قهوه عالی است، اما صبح‌ها پشت دستگاه می‌مانم و چند بار دیر به جلسه رسیده‌ام. اگر صف اسپرسو جدا شود خیلی بهتر می‌شود.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-11, 9, now),
      answers: [
        { order: 1, value: "چند بار در هفته" },
        { order: 2, value: "خوب" },
        { order: 3, value: "طولانی" },
        { order: 4, value: "قیمت نوشیدنی سرد" },
        {
          order: 5,
          value:
            "کلدبرو و آیس‌لاته نسبت به حجم لیوان گران شده. کیفیت خوب است ولی برای خرید روزانه مردد می‌شوم.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-10, 11, now),
      answers: [
        { order: 1, value: "هفته‌ای یک بار" },
        { order: 2, value: "عالی" },
        { order: 3, value: "قابل قبول" },
        { order: 4, value: "گزینه بدون قند یا شیر گیاهی" },
        {
          order: 5,
          value:
            "لطفاً سیروپ بدون قند و شیر جو دوسر را ثابت در منو بگذارید. الان هر بار باید جدا بپرسم و گاهی موجود نیست.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-9, 16, now),
      answers: [
        { order: 1, value: "چند بار در هفته" },
        { order: 2, value: "عالی" },
        { order: 3, value: "کوتاه" },
        { order: 4, value: "تنوع دانه برای خرید خانه" },
        {
          order: 5,
          value:
            "اسپرسوی سپیدار تمیز و شیرین است. همان دانه‌ای که در فنجان می‌خورم را دوست دارم بسته ۲۵۰ گرمی هم بخرم.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-8, 10, now),
      answers: [
        { order: 1, value: "تقریباً هر روز" },
        { order: 2, value: "خوب" },
        { order: 3, value: "خیلی طولانی" },
        { order: 4, value: "سرعت سرو در ساعت شلوغ صبح" },
        {
          order: 5,
          value:
            "ساعت ۸ تا ۹ صبح فقط یک باریستا پشت بار است. کیفیت فنجان خوب می‌ماند ولی انتظار اذیت‌کننده است.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-7, 18, now),
      answers: [
        { order: 1, value: "ماهی چند بار" },
        { order: 2, value: "متوسط" },
        { order: 3, value: "قابل قبول" },
        { order: 4, value: "قیمت نوشیدنی سرد" },
        {
          order: 5,
          value:
            "برای قرار عصر می‌آیم. فضای کافه خوب است، اما قیمت آیس‌امریکانو از دو کافه نزدیک بالاتر است.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-6, 14, now),
      answers: [
        { order: 1, value: "هفته‌ای یک بار" },
        { order: 2, value: "عالی" },
        { order: 3, value: "کوتاه" },
        { order: 4, value: "گزینه بدون قند یا شیر گیاهی" },
        {
          order: 5,
          value:
            "من دیابت دارم و نوشیدنی بدون قند می‌خواهم. اگر کنار هر آیتم مشخص شود بدون قند قابل سفارش است، بیشتر می‌آیم.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-5, 12, now),
      answers: [
        { order: 1, value: "چند بار در هفته" },
        { order: 2, value: "عالی" },
        { order: 3, value: "قابل قبول" },
        { order: 4, value: "تنوع دانه برای خرید خانه" },
        {
          order: 5,
          value:
            "برشته‌کاری داخلی نقطه قوت سپیدار است. تاریخ رست روی پاکت مشخص است و عطر دانه تا خانه حفظ می‌شود.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-3, 8, now),
      answers: [
        { order: 1, value: "تقریباً هر روز" },
        { order: 2, value: "خوب" },
        { order: 3, value: "طولانی" },
        { order: 4, value: "سرعت سرو در ساعت شلوغ صبح" },
        {
          order: 5,
          value:
            "کیفیت قهوه را دوست دارم و به‌خاطر همین می‌مانم. فقط صف صبح باید کوتاه‌تر شود وگرنه بعضی روزها از کنار کافه رد می‌شوم.",
        },
      ],
    },
    {
      createdAt: utcInstantFromToday(-2, 17, now),
      answers: [
        { order: 1, value: "ماهی چند بار" },
        { order: 2, value: "خوب" },
        { order: 3, value: "قابل قبول" },
        { order: 4, value: "قیمت نوشیدنی سرد" },
        {
          order: 5,
          value:
            "لاته گرم ارزش خرید دارد. نوشیدنی سرد را کمتر می‌گیرم چون قیمتش با بودجه دانشجویی جور نیست. اگر سایز کوچک‌تر باشد امتحان می‌کنم.",
        },
      ],
    },
  ];
}

function strategyStructuredData(now: Date): StoredStrategyData {
  const researchedAt = now.toISOString();
  const stored: StoredStrategyData = {
    enabledTools: [
      "foundations",
      "segmentation",
      "targeting",
      "positioning",
      "generic",
      "competitive",
      "swot",
      "space",
      "ie",
      "gsm",
      "five_p",
      "deliberate_emergent",
      "schools",
    ],
    foundations: {
      vision: "سپیدار تا سه سال آینده مرجع محلی قهوه تازه برای خانه و کافه‌های همکار در تهران مرکزی باشد.",
      mission:
        "رست روزانه دانه باکیفیت و سرو فنجان ثابت برای مشتری خانگی و کافه همکار، با قیمت قابل دفاع و تجربه خرید ساده.",
      values: "تازگی رست، صداقت خاستگاه، ثبات طعم بین شیفت‌ها، و احترام به زمان مشتری صبح.",
      goals: "افزایش سهم فروش بسته خانگی و حفظ کیفیت فنجان در ساعت اوج صبح.",
      planningLevel: "marketing",
      timeHorizon: "medium_2_3",
      sourceType: "manual",
      sourceNote: "جمع‌بندی مدیر کارگاه پس از مرور فروش فصل گذشته.",
      updatedAtUtc: researchedAt,
    },
    segmentation: {
      segments: [
        {
          id: "home_brew",
          name: "مصرف‌کننده خانگی دانه تخصصی",
          scores: {
            differentiation: 8,
            competitive_intensity: 6,
            entry_barriers: 7,
            market_size: 7,
            growth_rate: 8,
            profitability: 8,
            strategic_fit: 9,
            capabilities: 8,
            maturity_timing: 7,
          },
          note: "خریدار بسته ۲۵۰ گرمی که تاریخ رست و خاستگاه را می‌پرسد.",
        },
        {
          id: "morning_cafe",
          name: "مراجع ثابت کافه در ساعت صبح",
          scores: {
            differentiation: 7,
            competitive_intensity: 5,
            entry_barriers: 6,
            market_size: 8,
            growth_rate: 6,
            profitability: 6,
            strategic_fit: 8,
            capabilities: 7,
            maturity_timing: 8,
          },
          note: "صف ۸ تا ۹:۳۰ گلوگاه این بخش است.",
        },
        {
          id: "partner_cafes",
          name: "کافه‌های همکار عمده",
          scores: {
            differentiation: 7,
            competitive_intensity: 6,
            entry_barriers: 7,
            market_size: 5,
            growth_rate: 7,
            profitability: 7,
            strategic_fit: 8,
            capabilities: 6,
            maturity_timing: 6,
          },
          note: "چهار کافه فعلی ظرفیت آموزش و ارسال دو هفته یک‌بار دارند.",
        },
      ],
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    targeting: {
      coveragePattern: "selective_specialization",
      coverageApproach: "differentiated",
      geScores: [
        { segmentId: "home_brew", attractiveness: 5, strength: 4 },
        { segmentId: "morning_cafe", attractiveness: 4, strength: 4 },
        { segmentId: "partner_cafes", attractiveness: 3, strength: 3 },
      ],
      pvp: { personal: 8, value: 8, profitability: 7 },
      bcgProducts: [
        { name: "بسته ۲۵۰ گرمی عربیکا", quadrant: "star", note: "رشد سفارش آنلاین بالاتر از منوی حضوری است." },
        { name: "اسپرسو و شیرمحور کافه", quadrant: "cash_cow", note: "جریان نقد روزانه شعبه را نگه می‌دارد." },
        { name: "کلدبرو فصل گرم", quadrant: "question", note: "حساسیت قیمت بالاست و باید سایز کوچک آزموده شود." },
        { name: "همکاری اینفلوئنسر فصل گذشته", quadrant: "dog", note: "هزینه جذب با حاشیه فعلی جور نبود." },
      ],
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    positioning: {
      usp: "رست همان روز کارگاه یوسف‌آباد با تاریخ مشخص روی پاکت و فنجان ثابت در بار کافه.",
      statement:
        "برای مصرف‌کننده خانگی و کافه همکاری که تازگی و خاستگاه برایش مهم است، سپیدار رستری محلی است که دانه را نزدیک مصرف برشته می‌کند؛ برخلاف قهوه بسته‌بندی صنعتی، تاریخ رست و پروفایل طعمی شفاف است.",
      valuePrice: "more_for_more",
      strategyClock: "4",
      clockNote: "تمایز روی تازگی رست و ثبات فنجان است، نه ارزان‌ترین نوشیدنی محله.",
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    generic: {
      direction: "differentiation",
      narrative:
        "سپیدار با رهبری هزینه رقابت نمی‌کند. تمایز روی رست تازه، آموزش باریستا و شفافیت خاستگاه است و برای بخش خانگی و کافه همکار قیمت ممتاز قابل دفاع می‌ماند.",
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    competitive: {
      role: "nicher",
      offensive: ["flank", "guerrilla"],
      defensive: ["position", "mobile"],
      note: "تمرکز روی نیچ کیفیت محلی است؛ حمله از اطراف روی بسته خانگی و دفاع از موقعیت با باشگاه مشتریان.",
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    swot: {
      strengths: ["رست داخلی و کنترل پروفایل", "رابطه مستقیم با مشتری ثابت", "پاکت با تاریخ رست"],
      weaknesses: ["صف صبح", "موجودی دستی کارگاه", "ظرفیت محدود عمده"],
      opportunities: ["رشد خرید خانگی دانه", "کافه‌های همکار جدید", "سفارش سایت"],
      threats: ["نوسان ارز دانه سبز", "رقابت کافه‌های زنجیره‌ای", "حساسیت قیمت نوشیدنی سرد"],
      so: "بسته خانگی را با محتوای تاریخ رست و ارسال منظم رشد دهید.",
      wo: "صف صبح را با پیش‌سفارش و موجودی ایمنی کوتاه کنید.",
      st: "تمایز تازگی را در برابر جنگ قیمت زنجیره‌ای حفظ کنید.",
      wt: "هزینه اینفلوئنسر را تکرار نکنید و خرید دانه را فصلی قفل کنید.",
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    space: {
      factors: {
        fs: [
          { key: "roi", score: 4 },
          { key: "liquidity", score: 3 },
          { key: "cash_flow", score: 4 },
        ],
        is: [
          { key: "growth_potential", score: 5 },
          { key: "profit_potential", score: 4 },
          { key: "financial_stability", score: 3 },
        ],
        es: [
          { key: "inflation", score: -4 },
          { key: "demand_variability", score: -3 },
          { key: "competitive_pressure", score: -4 },
        ],
        ca: [
          { key: "product_quality", score: -4 },
          { key: "customer_loyalty", score: -3 },
          { key: "knowhow", score: -4 },
        ],
      },
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    ie: {
      ifeScore: null,
      efeScore: null,
      ifeFactors: [
        { name: "کیفیت رست و فنجان", weight: 0.4, rating: 3.5 },
        { name: "وفاداری مشتری ثابت", weight: 0.3, rating: 3.2 },
        { name: "عملیات کارگاه و صف", weight: 0.3, rating: 2.8 },
      ],
      efeFactors: [
        { name: "رشد مصرف خانگی", weight: 0.4, rating: 3.4 },
        { name: "شدت رقابت محلی", weight: 0.3, rating: 2.4 },
        { name: "قدرت خرید مشتری", weight: 0.3, rating: 2.2 },
      ],
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    gsm: {
      growth: "fast",
      position: "strong",
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    fiveP: {
      selected: ["plan", "pattern", "position", "perspective"],
      notes: {
        plan: "برنامه میان‌مدت روی بسته خانگی و ثبات فنجان صبح است.",
        pattern: "الگوی واقعی، رست نزدیک به روز فروش و اصلاح قیمت همراه محموله است.",
        position: "موضع برند، رستری محلی با تاریخ رست شفاف است.",
        perspective: "دیدگاه تیم، کیفیت قابل تکرار مهم‌تر از تخفیف کوتاه است.",
      },
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    deliberateEmergent: {
      level: 4,
      note: "بازار قهوه و ارز متلاطم است؛ برنامه میان‌مدت لازم است اما منو و خرید باید از یادگیری ماهانه اصلاح شود.",
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
    schools: {
      items: [
        {
          key: "entrepreneurial",
          fit: 5,
          note: "جهت برند هنوز از چشم‌انداز مدیر کارگاه می‌آید و باید مکتوب بماند.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
        {
          key: "learning",
          fit: 4,
          note: "اصلاح صف صبح و قیمت کلدبرو باید با آزمون کوچک ماهانه انجام شود.",
          sourceType: "manual",
          updatedAtUtc: researchedAt,
        },
      ],
      sourceType: "manual",
      updatedAtUtc: researchedAt,
    },
  };

  const parsed = parseStoredStrategyData(stored);
  if (!parsed) {
    throw new Error("پروفایل استراتژی نمونه معتبر نیست.");
  }
  return parsed;
}

function assertDataset(dataset: DemoDataset): void {
  if (dataset.goals.length !== 4) {
    throw new Error("مجموعه نمونه باید چهار هدف SMART داشته باشد.");
  }
  if (dataset.campaigns.length !== 4) {
    throw new Error("مجموعه نمونه باید چهار کمپین داشته باشد.");
  }
  if (dataset.surveys.length !== 2) {
    throw new Error("مجموعه نمونه باید دو نظرسنجی داشته باشد.");
  }
  const published = dataset.surveys[0];
  const draft = dataset.surveys[1];
  if (!published || published.responses.length !== 10) {
    throw new Error("نظرسنجی منتشرشده باید ده پاسخ داشته باشد.");
  }
  if (!draft || draft.responses.length !== 0) {
    throw new Error("نظرسنجی پیش‌نویس نباید پاسخ داشته باشد.");
  }

  for (const campaign of dataset.campaigns) {
    if (campaign.actualSpend === null || campaign.actualRevenue === null) continue;
    const finance = calculateCampaignFinance({
      actualSpend: Number(campaign.actualSpend),
      actualRevenue: Number(campaign.actualRevenue),
      leadsCount: campaign.leadsCount,
      conversionsCount: campaign.conversionsCount,
    });
    if (campaign.name.includes("باشگاه مشتریان") && (finance.roiPercent ?? 0) <= 0) {
      throw new Error("کمپین باشگاه مشتریان باید ROI مثبت داشته باشد.");
    }
    if (campaign.name.includes("اینفلوئنسر") && (finance.roiPercent ?? 0) >= 0) {
      throw new Error("کمپین اینفلوئنسر باید ROI منفی داشته باشد.");
    }
  }

  const planned = dataset.campaigns.find((campaign) => campaign.status === "DRAFT");
  if (
    !planned ||
    planned.actualSpend !== null ||
    planned.actualRevenue !== null ||
    planned.leadsCount !== null ||
    planned.conversionsCount !== null
  ) {
    throw new Error("کمپین برنامه‌ریزی‌شده نباید عملکرد واقعی داشته باشد.");
  }

  const statuses = dataset.studies.map((study) => {
    const metrics = calculateFeasibilityMetrics({
      fixedCosts: Number(study.fixedCosts),
      variableCostPerUnit: Number(study.variableCostPerUnit),
      sellingPricePerUnit: Number(study.sellingPricePerUnit),
      expectedMonthlyUnits: study.expectedMonthlyUnits,
      initialInvestment: Number(study.initialInvestment),
    });
    if (metrics.status !== study.expectedStatus) {
      throw new Error(`وضعیت امکان‌سنجی «${study.title}» با انتظار هم‌خوان نیست.`);
    }
    return metrics;
  });

  const feasible = statuses[0];
  const risky = statuses[1];
  const blocked = statuses[2];
  if (!feasible || feasible.marginOfSafetyPercent === null || feasible.marginOfSafetyPercent < 40) {
    throw new Error("طرح شدنی باید حاشیه ایمنی بالا داشته باشد.");
  }
  if (!feasible.paybackMonths || feasible.paybackMonths > 12) {
    throw new Error("طرح شدنی باید بازگشت سرمایه سریع داشته باشد.");
  }
  if (!risky || (risky.marginOfSafetyPercent ?? 100) >= 20) {
    throw new Error("طرح پرریسک باید حاشیه ایمنی پایین داشته باشد.");
  }
  if (!blocked || blocked.monthlyNetProfit >= 0) {
    throw new Error("طرح نشدنی باید سود ماهانه منفی داشته باشد.");
  }

  const space = dataset.strategy.space ? calculateSpace(dataset.strategy.space.factors) : null;
  if (!space || space.x === null || space.y === null || space.quadrant !== "aggressive") {
    throw new Error("نمونه استراتژی باید مختصات SPACE تهاجمی واقعی داشته باشد.");
  }
  const ieScores = dataset.strategy.ie ? resolveIeScores(dataset.strategy.ie) : null;
  if (!ieScores || ieScores.ife === null || ieScores.efe === null) {
    throw new Error("نمونه استراتژی باید امتیاز IE قابل محاسبه داشته باشد.");
  }
  const ie = ieCell(ieScores.ife, ieScores.efe);
  if (ie.zone !== "grow") {
    throw new Error("نمونه استراتژی باید در ناحیه ساخت و رشد IE باشد.");
  }
  const schools = dataset.strategy.schools?.items.map((item) => item.key) ?? [];
  if (!schools.includes("entrepreneurial") || !schools.includes("learning")) {
    throw new Error("نمونه استراتژی باید مکاتب کارآفرینانه و یادگیری را داشته باشد.");
  }
}

export function buildSepidarDemoDataset(now: Date = new Date()): DemoDataset {
  const pestel = pestelIndicators(now);
  const porter = porterIndicators(now);
  const micro = microStructuredData(now);
  const strategy = strategyStructuredData(now);

  const dataset: DemoDataset = {
    company: {
      name: DEMO_COMPANY_NAME,
      industry: DEMO_COMPANY_INDUSTRY,
    },
    macro: {
      political:
        "واردات دانه سبز و قطعات رستر به ترخیص وابسته است. سیاست تجاری و تعرفه، برنامه خرید فصلی سپیدار را کوتاه‌مدت کرده است.",
      economic:
        "تورم بالا، نوسان ارز و افت قدرت خرید فاصله اصلاح منو را کم کرده و مشتری را نسبت به قیمت نوشیدنی سرد حساس کرده است.",
      social:
        "فرهنگ کافه‌نشینی و سفارش آنلاین رشد کرده است. مشتری کیفیت دانه را می‌فهمد، اما برای مصرف روزانه هنوز قیمت را چک می‌کند.",
      technological:
        "فروش سایت و اپ‌های ارسال غذا جدی شده، ولی موجودی رستری و صندوق هنوز یکپارچه نیست و صف صبح به نیروی انسانی وابسته است.",
      environmental:
        "هزینه گاز و برق رستری بالاست. الگوی فصلی تقاضا مشخص است و بسته‌بندی پایدار هنوز هزینه قابل مدیریتی دارد.",
      legal:
        "مجوز بهداشت کافه و کارگاه، بیمه نیرو و برچسب قیمت مهم‌ترین الزام‌های جاری هستند و تمدید مجوز زمان‌بر است.",
      indicators: pestel,
    },
    meso: {
      rivalry: roundForceScore(porterForceAverage(porter, "rivalry"), 4),
      newEntrantsThreat: roundForceScore(porterForceAverage(porter, "newEntrantsThreat"), 3),
      substitutesThreat: roundForceScore(porterForceAverage(porter, "substitutesThreat"), 4),
      buyerPower: roundForceScore(porterForceAverage(porter, "buyerPower"), 4),
      supplierPower: roundForceScore(porterForceAverage(porter, "supplierPower"), 4),
      indicators: porter,
    },
    micro: {
      product:
        "کافه و برشته‌کاری سپیدار از سال ۱۳۹۸ در تهران کار می‌کند. دانه سبز را در کارگاه کوچک یوسف‌آباد برشته می‌کند و همان پروفایل را در بار کافه و فروش آنلاین عرضه می‌کند. منو روی اسپرسو، فیلتر، کلدبرو و سه ترکیب شیر تمرکز دارد. بسته‌های ۲۵۰ گرمی عربیکا با تاریخ رست برای مصرف خانگی و چند کافه همکار فرستاده می‌شود. معرفی کسب‌وکار: سپیدار یک رستری محلی است که می‌خواهد کیفیت فنجان را ثابت نگه دارد و سهم فروش دانه خانگی را بالا ببرد.",
      price:
        "اسپرسو از ۱۲۸ هزار تومان، لاته ۱۶۸ هزار تومان و کلدبرو ۱۸۵ هزار تومان است. بسته ۲۵۰ گرمی بین ۴۸۰ تا ۵۶۰ هزار تومان قیمت می‌خورد. اصلاح قیمت معمولاً ماهانه و هم‌زمان با خرید محموله جدید انجام می‌شود. برای باشگاه مشتریان، هر هشتمین نوشیدنی گرم با پیامک تخفیف دارد.",
      place:
        "یک شعبه حضوری با ۲۸ صندلی در یوسف‌آباد، فروش تلفنی و سایت برای بسته دانه، و ارسال با پیک شهری در محدوده مرکزی تهران. عمده محدود به چهار کافه همکار است که هر دو هفته یک بار دانه تازه می‌گیرند.",
      promotion:
        "اینستاگرام کانال اصلی معرفی رست هفته است. پیامک باشگاه برای مشتری ثابت استفاده می‌شود. همکاری اینفلوئنسری فصل گذشته پرهزینه بود و فعلاً متوقف است. تخفیف صبحانه روزهای شنبه تا دوشنبه برای پر کردن ساعت خلوت قبل از ظهر اجرا می‌شود.",
      people:
        "دو باریستای تمام‌وقت، یک کمک‌کار عصر، یک مسئول رستری و یک پیک پاره‌وقت. مدیر کافه شیفت صبح را خودش می‌ایستد. آموزش عصاره‌گیری هر ماه یک بار تکرار می‌شود تا طعم فنجان بین شیفت‌ها جابه‌جا نشود.",
      process:
        "سفارش حضوری روی صندوق ثبت می‌شود. سفارش سایت صبح روز بعد برشته و عصر ارسال می‌شود. موجودی دانه سبز و تاریخ رست در دفتر کارگاه نوشته می‌شود. گلوگاه فعلی صف اسپرسو بین ساعت ۸ تا ۹:۳۰ صبح است.",
      physicalEvidence:
        "پاکت کرافت با برچسب خاستگاه و تاریخ رست، فنجان سرامیکی دست‌ساز، تخته منوی چوبی و بوی رست تازه در فضای کافه. در سایت، عکس همان پاکت و توضیح نت طعمی کنار هر محصول آمده است.",
      structuredData: micro,
    },
    strategy,
    goals: [
      {
        smartGoal:
          "تا مهلت تعیین‌شده، بازدید ماهانه صفحه منو و فروشگاه آنلاین سپیدار از طریق سئو و اینستاگرام به ۱۲۰۰۰ بازدید برسد تا آگاهی برند در میان مخاطب خانگی بیشتر شود.",
        metric: "بازدید ماهانه صفحه منو و فروشگاه",
        targetValue: "12000",
        deadline: utcDateFromToday(45, now),
      },
      {
        smartGoal:
          "تا مهلت تعیین‌شده، تعداد لید باشگاه پیامکی از مراجعان ثابت کافه به ۸۵۰ نفر برسد تا علاقه و ثبت‌نام در برنامه وفاداری رشد کند.",
        metric: "تعداد لید باشگاه پیامکی",
        targetValue: "850",
        deadline: utcDateFromToday(75, now),
      },
      {
        smartGoal:
          "تا مهلت تعیین‌شده، تعداد سرنخ مشاوره تأمین عمده دانه برای کافه‌های همکار به ۴۰ سرنخ برسد تا مرحله بررسی و مقایسه پیشنهاد عمده کامل شود.",
        metric: "تعداد سرنخ تأمین عمده دانه",
        targetValue: "40",
        deadline: utcDateFromToday(110, now),
      },
      {
        smartGoal:
          "تا مهلت تعیین‌شده، فروش ماهانه بسته ۲۵۰ گرمی دانه به ۴۲۰ سفارش برسد و نرخ تبدیل فروشگاه آنلاین حداقل ۱۸ درصد شود.",
        metric: "تعداد سفارش فروش بسته ۲۵۰ گرمی",
        targetValue: "420",
        deadline: utcDateFromToday(150, now),
      },
    ],
    campaigns: [
      {
        name: "باشگاه مشتریان پیامکی پاییز",
        targetAudience: "مشتریان ثابت کافه و خریداران قبلی بسته دانه در تهران",
        budget: money(18_000_000),
        startDate: utcDateFromToday(-70, now),
        endDate: utcDateFromToday(-14, now),
        status: "COMPLETED",
        promotionalTools: ["پیامک"],
        actualSpend: money(16_500_000),
        actualRevenue: money(74_200_000),
        leadsCount: 436,
        conversionsCount: 188,
      },
      {
        name: "کمپین اینفلوئنسر معرفی رست فصل",
        targetAudience: "دنبال‌کنندگان سبک زندگی و قهوه تخصصی در اینستاگرام تهران",
        budget: money(85_000_000),
        startDate: utcDateFromToday(-55, now),
        endDate: utcDateFromToday(-20, now),
        status: "COMPLETED",
        promotionalTools: ["اینفلوئنسر", "اینستاگرام"],
        actualSpend: money(91_800_000),
        actualRevenue: money(39_400_000),
        leadsCount: 274,
        conversionsCount: 41,
      },
      {
        name: "تخفیف صبحانه روزهای ابتدای هفته",
        targetAudience: "کارمندان و دانشجویان مسیر صبح یوسف‌آباد و فاطمی",
        budget: money(22_000_000),
        startDate: utcDateFromToday(-18, now),
        endDate: utcDateFromToday(24, now),
        status: "ACTIVE",
        promotionalTools: ["اینستاگرام", "پیامک"],
        actualSpend: money(12_400_000),
        actualRevenue: money(17_100_000),
        leadsCount: 163,
        conversionsCount: 72,
      },
      {
        name: "راهنمای خرید دانه خانگی و ایمیل خوشامد",
        targetAudience: "بازدیدکنندگان سایت که هنوز اولین بسته را نخریده‌اند",
        budget: money(14_500_000),
        startDate: utcDateFromToday(21, now),
        endDate: utcDateFromToday(63, now),
        status: "DRAFT",
        promotionalTools: ["سئو و محتوا", "ایمیل"],
        actualSpend: null,
        actualRevenue: null,
        leadsCount: null,
        conversionsCount: null,
      },
    ],
    surveys: [
      {
        title: "نظرسنجی تجربه مشتریان و کیفیت منو",
        description:
          "نظر مشتریان حضوری و آنلاین درباره کیفیت قهوه، زمان انتظار صبح، قیمت نوشیدنی سرد و پیشنهادهای منو.",
        status: "ACTIVE",
        expiresAt: requireUtcDate(utcCalendarFromToday(40, now)),
        questions: [
          {
            prompt: "معمولاً چند وقت یک‌بار از سپیدار خرید می‌کنید؟",
            type: "MULTIPLE_CHOICE",
            options: ["تقریباً هر روز", "چند بار در هفته", "هفته‌ای یک بار", "ماهی چند بار"],
            order: 1,
          },
          {
            prompt: "کیفیت قهوه و نوشیدنی‌های منو را چگونه ارزیابی می‌کنید؟",
            type: "LIKERT",
            options: [...likertQuality],
            order: 2,
          },
          {
            prompt: "زمان انتظار دریافت سفارش در ساعت‌های شلوغ را چگونه دیدید؟",
            type: "LIKERT",
            options: [...likertWait],
            order: 3,
          },
          {
            prompt: "کدام مورد بیشتر باید بهتر شود؟",
            type: "MULTIPLE_CHOICE",
            options: [
              "سرعت سرو در ساعت شلوغ صبح",
              "قیمت نوشیدنی سرد",
              "گزینه بدون قند یا شیر گیاهی",
              "تنوع دانه برای خرید خانه",
            ],
            order: 4,
          },
          {
            prompt: "اگر یک پیشنهاد برای منو یا خدمت سپیدار دارید، بنویسید.",
            type: "TEXT",
            options: [],
            order: 5,
          },
        ],
        responses: publishedSurveyResponses(now),
      },
      {
        title: "پیش‌نویس نظرسنجی ارسال آنلاین و بسته‌بندی دانه",
        description:
          "پیش‌نویس داخلی برای سنجش رضایت از ارسال پیک و کیفیت پاکت ۲۵۰ گرمی. هنوز منتشر نشده و پاسخی ندارد.",
        status: "INACTIVE",
        expiresAt: null,
        questions: [
          {
            prompt: "آخرین بسته دانه را از کدام کانال خریدید؟",
            type: "MULTIPLE_CHOICE",
            options: ["سایت سپیدار", "اینستاگرام", "خرید حضوری از کافه"],
            order: 1,
          },
          {
            prompt: "وضعیت ظاهری پاکت هنگام تحویل را چگونه ارزیابی می‌کنید؟",
            type: "LIKERT",
            options: [...likertQuality],
            order: 2,
          },
          {
            prompt: "اگر نکته‌ای درباره ارسال یا بسته‌بندی دارید، بنویسید.",
            type: "TEXT",
            options: [],
            order: 3,
          },
        ],
        responses: [],
      },
    ],
    studies: [
      {
        title: "فروش آنلاین بسته ۲۵۰ گرمی دانه قهوه",
        description:
          "فروش بسته خانگی از سایت با برشته‌کاری داخلی. حاشیه هر بسته بالاست و هزینه ثابت بیشتر مربوط به محتوا، بسته‌بندی و پشتیبانی سفارش است.",
        fixedCosts: money(24_000_000),
        variableCostPerUnit: money(285_000),
        sellingPricePerUnit: money(520_000),
        expectedMonthlyUnits: 380,
        initialInvestment: money(165_000_000),
        expectedStatus: "FEASIBLE",
      },
      {
        title: "راه‌اندازی منوی برانچ و صبحانه گرم",
        description:
          "افزودن صبحانه گرم آخر هفته با سرآشپز پاره‌وقت. فروش پیش‌بینی‌شده کمی بالاتر از نقطه سربه‌سر است و حاشیه ایمنی پایین می‌ماند.",
        fixedCosts: money(56_000_000),
        variableCostPerUnit: money(210_000),
        sellingPricePerUnit: money(395_000),
        expectedMonthlyUnits: 340,
        initialInvestment: money(480_000_000),
        expectedStatus: "RISKY",
      },
      {
        title: "ارسال رایگان پیک اختصاصی برای سفارش‌های خرد",
        description:
          "حذف هزینه ارسال برای سفارش زیر ۳۵۰ هزار تومان با پیک اختصاصی. حاشیه هر ارسال هزینه پیک و حقوق نیرو را پوشش نمی‌دهد.",
        fixedCosts: money(32_000_000),
        variableCostPerUnit: money(78_000),
        sellingPricePerUnit: money(90_000),
        expectedMonthlyUnits: 220,
        initialInvestment: money(95_000_000),
        expectedStatus: "NOT_FEASIBLE",
      },
    ],
  };

  assertDataset(dataset);
  return dataset;
}

export function demoMacroIndicatorsJson(indicators: StoredPestelIndicators) {
  return indicatorsToJson(indicators);
}

export function demoPorterIndicatorsJson(indicators: StoredPorterIndicators) {
  return indicatorsToJson(indicators);
}

export function demoMicroDataJson(data: StoredMicroData) {
  return JSON.parse(JSON.stringify(data));
}

export function demoStrategyDataJson(data: StoredStrategyData) {
  return strategyDataToJson(data);
}
