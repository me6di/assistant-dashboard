import { z } from "zod";

import { isUtcInstant } from "@/lib/dates";

export const strategySourceTypes = ["manual", "ai_research", "web_report"] as const;
export type StrategySourceType = (typeof strategySourceTypes)[number];

export const strategySourceTypeLabels = {
  manual: "توسط مدیر",
  ai_research: "دیپ ریسرچ AI",
  web_report: "گزارش سایت",
} as const;

export const strategySourceTypeSchema = z.enum(strategySourceTypes);

export type StrategySourceMeta = {
  sourceType: StrategySourceType;
  sourceUrls?: string[];
  sourceNote?: string;
  updatedAtUtc?: string;
};

export type StrategyToolDef = {
  key: string;
  title: string;
  englishTitle: string;
  definitionAndRole: string;
};

export const strategySectionKeys = ["foundations_stp", "competitive", "mintzberg"] as const;
export type StrategySectionKey = (typeof strategySectionKeys)[number];

export const strategyToolKeys = [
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
] as const;
export type StrategyToolKey = (typeof strategyToolKeys)[number];

export const strategyTools: readonly (StrategyToolDef & { key: StrategyToolKey; section: StrategySectionKey })[] = [
  {
    key: "foundations",
    section: "foundations_stp",
    title: "مبانی و افق استراتژیک",
    englishTitle: "Strategic foundations and horizon",
    definitionAndRole:
      "چشم‌انداز، مأموریت بازارمحور، ارزش‌های محوری و اهداف غایی جهت بلندمدت کسب‌وکار را مشخص می‌کنند. سطح برنامه‌ریزی و افق زمانی تعیین می‌کند تصمیم‌ها در سطح شرکت، واحد کسب‌وکار، بازاریابی یا بخش بازار گرفته شود و برنامه برای چند سال نوشته شود.",
  },
  {
    key: "segmentation",
    section: "foundations_stp",
    title: "اولویت‌بندی بخش‌های بازار",
    englishTitle: "Segmentation Priority Matrix",
    definitionAndRole:
      "ماتریس اولویت بخش‌بندی هر بخش بازار را با نه معیار وزنی در سه گروه رقابت‌پذیری، فرصت بازار و امکان‌پذیری می‌سنجد. امتیاز وزنی و رتبه به مدیر نشان می‌دهد کدام بخش ارزش تمرکز منابع را دارد.",
  },
  {
    key: "targeting",
    section: "foundations_stp",
    title: "انتخاب بازار هدف",
    englishTitle: "Targeting",
    definitionAndRole:
      "انتخاب بازار هدف مشخص می‌کند شرکت کدام بخش‌ها را با چه الگوی پوشش محصول-بازار و چه رویکردی دنبال کند. ماتریس GE، روش PVP و ماتریس BCG همین انتخاب را از زاویه جذابیت، تناسب و جایگاه محصول کامل می‌کنند.",
  },
  {
    key: "positioning",
    section: "foundations_stp",
    title: "جایگاه‌یابی در بازار",
    englishTitle: "Positioning",
    definitionAndRole:
      "جایگاه‌یابی وعده متمایز برند را در ذهن مشتری هدف قفل می‌کند. پیشنهاد فروش منحصربه‌فرد، بیانیه جایگاه، ماتریس ارزش-قیمت و ساعت استراتژی باید با هم سازگار باشند تا پیام فروش پراکنده نشود.",
  },
  {
    key: "generic",
    section: "competitive",
    title: "سه‌گانه استراتژی‌های بازاریابی",
    englishTitle: "Generic competitive strategies",
    definitionAndRole:
      "سه‌گانه پورتر جهت اصلی رقابت را انتخاب می‌کند: رهبری هزینه، تمایز، یا تمرکز روی یک نیچ. این جهت باید با قابلیت واقعی شرکت و فشار رقابتی صنعت هم‌خوان باشد.",
  },
  {
    key: "competitive",
    section: "competitive",
    title: "جایگاه و تاکتیک‌های رقابتی",
    englishTitle: "Competitive position and tactics",
    definitionAndRole:
      "نقش بازار — رهبر، چالشگر، دنباله‌رو یا حفره‌پرکن — نوع اقدام تهاجمی یا تدافعی را تعیین می‌کند. انتخاب تاکتیک بدون شناخت سهم و قدرت نسبی معمولاً منابع را هدر می‌دهد.",
  },
  {
    key: "swot",
    section: "competitive",
    title: "ماتریس SWOT / TOWS",
    englishTitle: "SWOT / TOWS matrix",
    definitionAndRole:
      "SWOT قوت، ضعف، فرصت و تهدید را جدا می‌کند و TOWS آن‌ها را به راهبرد ترکیبی تبدیل می‌کند: تهاجمی، بازنگری، رقابتی و تدافعی. ارزش این ماتریس در تبدیل فهرست عوامل به اقدام است.",
  },
  {
    key: "space",
    section: "competitive",
    title: "ماتریس SPACE",
    englishTitle: "SPACE matrix",
    definitionAndRole:
      "ماتریس SPACE چهار بُعد توان مالی، قوت صنعت، ثبات محیط و مزیت رقابتی را میانگین می‌گیرد و مختصات برداری را در یکی از چهار ربع تهاجمی، محافظه‌کارانه، تدافعی یا رقابتی قرار می‌دهد.",
  },
  {
    key: "ie",
    section: "competitive",
    title: "ماتریس داخلی-خارجی IE",
    englishTitle: "Internal-External matrix",
    definitionAndRole:
      "ماتریس IE امتیاز عوامل داخلی و خارجی را در شبکه نه‌خانه می‌گذارد. خانه‌های ساخت و رشد، حفظ و نگهداری، یا برداشت و رهاسازی شدت سرمایه‌گذاری را مشخص می‌کنند.",
  },
  {
    key: "gsm",
    section: "competitive",
    title: "ماتریس استراتژی اصلی",
    englishTitle: "Grand Strategy Matrix",
    definitionAndRole:
      "ماتریس استراتژی اصلی رشد بازار را با موقعیت رقابتی ترکیب می‌کند. هر ربع مجموعه راهبردهای اولویت‌دار خود را دارد؛ از توسعه بازار تا کاهش دامنه یا واگذاری.",
  },
  {
    key: "five_p",
    section: "mintzberg",
    title: "پنج لنز استراتژی مینتزبرگ",
    englishTitle: "Mintzberg 5Ps",
    definitionAndRole:
      "مینتزبرگ استراتژی را فقط برنامه نمی‌داند. پنج لنز برنامه، الگو، موضع، دیدگاه و ترفند کمک می‌کند مدیر ببیند استراتژی اعلام‌شده با رفتار واقعی و تصویر ذهنی سازمان یکی هست یا نه.",
  },
  {
    key: "deliberate_emergent",
    section: "mintzberg",
    title: "طیف برنامه‌ریزی‌شده در برابر نوظهور",
    englishTitle: "Deliberate versus emergent strategy",
    definitionAndRole:
      "در بازار آرام می‌توان بیشتر برنامه‌ریزی کرد؛ در بازار متلاطم بخشی از استراتژی باید از یادگیری میدانی شکل بگیرد. این طیف تعادل میان برنامه از پیش نوشته و انطباق نوظهور را نشان می‌دهد.",
  },
  {
    key: "schools",
    section: "mintzberg",
    title: "ده مکتب استراتژی مینتزبرگ",
    englishTitle: "Mintzberg ten schools of strategy",
    definitionAndRole:
      "ده مکتب جنگل استراتژی سه گروه تجویزی، توصیفی و ترکیبی دارند. انتخاب مکتب یعنی مشخص کردن اینکه استراتژی این کسب‌وکار بیشتر طراحی می‌شود، از تجربه ساخته می‌شود، یا با پیکربندی دوره‌ای عوض می‌شود.",
  },
];

export const planningLevels = ["corporate", "business_unit", "marketing", "segment"] as const;
export type PlanningLevel = (typeof planningLevels)[number];
export const planningLevelLabels = {
  corporate: "شرکتی",
  business_unit: "واحد کسب‌وکار",
  marketing: "بازاریابی",
  segment: "بخش بازار",
} as const;

export const timeHorizons = ["long_3_5", "medium_2_3", "annual", "quarterly"] as const;
export type TimeHorizon = (typeof timeHorizons)[number];
export const timeHorizonLabels = {
  long_3_5: "بلندمدت ۳ تا ۵ سال",
  medium_2_3: "میان‌مدت ۲ تا ۳ سال",
  annual: "سالانه تاکتیکی",
  quarterly: "فصلی",
} as const;

export const segmentationCriteria = [
  {
    key: "differentiation",
    group: "competitiveness",
    title: "قابلیت تمایز",
    englishTitle: "Differentiation ability",
    weight: 0.15,
  },
  {
    key: "competitive_intensity",
    group: "competitiveness",
    title: "شدت رقابت",
    englishTitle: "Competitive intensity",
    weight: 0.15,
  },
  {
    key: "entry_barriers",
    group: "competitiveness",
    title: "موانع ورود",
    englishTitle: "Entry barriers",
    weight: 0.2,
  },
  {
    key: "market_size",
    group: "opportunity",
    title: "اندازه بازار",
    englishTitle: "Market size",
    weight: 0.1,
  },
  {
    key: "growth_rate",
    group: "opportunity",
    title: "نرخ رشد",
    englishTitle: "Growth rate",
    weight: 0.15,
  },
  {
    key: "profitability",
    group: "opportunity",
    title: "سودآوری",
    englishTitle: "Profitability",
    weight: 0.05,
  },
  {
    key: "strategic_fit",
    group: "feasibility",
    title: "تناسب فنی و استراتژیک",
    englishTitle: "Technical and strategic fit",
    weight: 0.1,
  },
  {
    key: "capabilities",
    group: "feasibility",
    title: "قابلیت‌ها",
    englishTitle: "Capabilities",
    weight: 0.05,
  },
  {
    key: "maturity_timing",
    group: "feasibility",
    title: "بلوغ و زمان‌بندی",
    englishTitle: "Maturity and timing",
    weight: 0.05,
  },
] as const;
export type SegmentationCriterionKey = (typeof segmentationCriteria)[number]["key"];

export const segmentationGroupLabels = {
  competitiveness: "رقابت‌پذیری (۵۰٪)",
  opportunity: "فرصت بازار (۳۰٪)",
  feasibility: "امکان‌پذیری (۲۰٪)",
} as const;

export const coveragePatterns = [
  "single_segment",
  "selective_specialization",
  "product_specialization",
  "market_specialization",
  "full_coverage",
] as const;
export type CoveragePattern = (typeof coveragePatterns)[number];
export const coveragePatternLabels = {
  single_segment: "تمرکز تک‌بخشی",
  selective_specialization: "تخصصی انتخابی",
  product_specialization: "تخصصی محصول",
  market_specialization: "تخصصی بازار",
  full_coverage: "پوشش کامل بازار",
} as const;

export const coverageApproaches = ["undifferentiated", "differentiated", "concentrated", "micromarketing"] as const;
export type CoverageApproach = (typeof coverageApproaches)[number];
export const coverageApproachLabels = {
  undifferentiated: "نامتمایز / انبوه",
  differentiated: "متمایز",
  concentrated: "متمرکز / نیچ",
  micromarketing: "میکروبازاریابی",
} as const;

export const geZoneLabels = {
  invest: "سرمایه‌گذاری و رشد",
  selective: "انتخابی",
  harvest: "برداشت",
} as const;
export type GeZone = keyof typeof geZoneLabels;

export const bcgQuadrants = ["star", "question", "cash_cow", "dog"] as const;
export type BcgQuadrant = (typeof bcgQuadrants)[number];
export const bcgQuadrantLabels = {
  star: "ستاره",
  question: "علامت سؤال",
  cash_cow: "گاو شیرده",
  dog: "سگ",
} as const;
export const bcgRecommendedStrategies = {
  star: "سرمایه‌گذاری برای حفظ رشد و سهم؛ ستاره امروز ممکن است گاو شیرده فردا باشد.",
  question: "انتخابی سرمایه‌گذاری کنید: یا سهم را بالا ببرید یا منابع را آزاد کنید.",
  cash_cow: "برداشت نقدینگی با حداقل سرمایه‌گذاری لازم برای حفظ سهم.",
  dog: "برداشت، واگذاری یا خروج؛ مگر اینکه نقش دفاعی یا تکمیلی داشته باشد.",
} as const;

export const valuePricePositions = [
  "more_for_more",
  "more_for_same",
  "more_for_less",
  "same_for_less",
  "less_for_much_less",
] as const;
export type ValuePricePosition = (typeof valuePricePositions)[number];
export const valuePriceLabels = {
  more_for_more: "بیشتر در برابر بیشتر",
  more_for_same: "بیشتر در برابر همان",
  more_for_less: "بیشتر در برابر کمتر",
  same_for_less: "همان در برابر کمتر",
  less_for_much_less: "کمتر در برابر خیلی کمتر",
} as const;

export const strategyClockPositions = ["1", "2", "3", "4", "5", "6"] as const;
export type StrategyClockPosition = (typeof strategyClockPositions)[number];
export const strategyClockCatalog = {
  "1": {
    title: "قیمت کم - ارزش کم",
    englishTitle: "Low price / low value",
    definitionAndRole:
      "موقعیت ۱ قیمت و ارزش ادراک‌شده را هر دو پایین نگه می‌دارد. این مسیر فقط وقتی پایدار است که مشتری آگاهانه کالای حداقلی می‌خرد و هزینه عملیات واقعاً پایین است.",
  },
  "2": {
    title: "قیمت کم",
    englishTitle: "Low price",
    definitionAndRole:
      "موقعیت ۲ ارزش متعارف را با قیمت پایین‌تر از رقبا عرضه می‌کند. موفقیت به کارایی هزینه و حجم فروش وابسته است، نه به تمایز لوکس.",
  },
  "3": {
    title: "هیبریدی",
    englishTitle: "Hybrid",
    definitionAndRole:
      "موقعیت ۳ ارزش بالاتر از میانگین را با قیمت رقابتی ترکیب می‌کند. این مسیر برای برندهایی مناسب است که کیفیت قابل دفاع دارند اما نمی‌خواهند در قله قیمت بایستند.",
  },
  "4": {
    title: "تمایز",
    englishTitle: "Differentiation",
    definitionAndRole:
      "موقعیت ۴ ارزش بالاتر را با قیمت بالاتر یا هم‌سطح بازار ممتاز می‌فروشد. تمایز باید برای مشتری هدف واقعی، قابل فهم و سخت‌کپی باشد.",
  },
  "5": {
    title: "تمایز متمرکز",
    englishTitle: "Focused differentiation",
    definitionAndRole:
      "موقعیت ۵ ارزش بسیار بالا را برای یک بخش محدود و حاضر به پرداخت قیمت ممتاز می‌سازد. دامنه محصول باید باریک بماند تا وعده جایگاه رقیق نشود.",
  },
  "6": {
    title: "مسیرهای پرریسک / محکوم به شکست",
    englishTitle: "High-risk / destined to fail",
    definitionAndRole:
      "موقعیت ۶ قیمت را بالا می‌برد بدون اینکه ارزش ادراک‌شده افزایش یابد. این مسیر معمولاً سهم را از دست می‌دهد مگر اصلاح فوری قیمت یا ارزش انجام شود.",
  },
} as const;

export const genericDirections = ["cost_leadership", "differentiation", "focus"] as const;
export type GenericDirection = (typeof genericDirections)[number];
export const genericDirectionLabels = {
  cost_leadership: "مزیت رقابتی / رهبری هزینه",
  differentiation: "تمایز",
  focus: "تمرکز / نیچ",
} as const;

export const competitiveRoles = ["leader", "challenger", "follower", "nicher"] as const;
export type CompetitiveRole = (typeof competitiveRoles)[number];
export const competitiveRoleLabels = {
  leader: "رهبر بازار (~۴۰٪)",
  challenger: "چالشگر (~۳۰٪)",
  follower: "دنباله‌رو (~۲۰٪)",
  nicher: "حفره‌پرکن (~۱۰٪)",
} as const;

export const offensiveTactics = ["frontal", "flank", "encirclement", "bypass", "guerrilla"] as const;
export type OffensiveTactic = (typeof offensiveTactics)[number];
export const offensiveTacticLabels = {
  frontal: "حمله از روبه‌رو",
  flank: "حمله از اطراف",
  encirclement: "محاصره",
  bypass: "حمله حاشیه‌ای",
  guerrilla: "حمله چریکی",
} as const;

export const defensiveTactics = [
  "position",
  "preemptive",
  "counteroffensive",
  "mobile",
  "flank",
  "contraction",
] as const;
export type DefensiveTactic = (typeof defensiveTactics)[number];
export const defensiveTacticLabels = {
  position: "دفاع از موقعیت",
  preemptive: "دفاع مقدم / پیشگیرانه",
  counteroffensive: "حمله متقابل",
  mobile: "دفاع متحرک",
  flank: "دفاع از اطراف",
  contraction: "عقب‌نشینی",
} as const;

export const spaceDimensions = ["fs", "is", "es", "ca"] as const;
export type SpaceDimension = (typeof spaceDimensions)[number];
export const spaceDimensionLabels = {
  fs: "توان مالی (FS)",
  is: "قوت صنعت (IS)",
  es: "ثبات محیط (ES)",
  ca: "مزیت رقابتی (CA)",
} as const;
export const spaceDimensionHints = {
  fs: "امتیاز ۱+ تا ۶+؛ هرچه بالاتر، توان مالی بیشتر",
  is: "امتیاز ۱+ تا ۶+؛ هرچه بالاتر، صنعت جذاب‌تر",
  es: "امتیاز ۱- تا ۶-؛ هرچه منفی‌تر، محیط بی‌ثبات‌تر",
  ca: "امتیاز ۱- تا ۶-؛ هرچه منفی‌تر، مزیت رقابتی ضعیف‌تر",
} as const;

export const spaceFactors: Record<SpaceDimension, readonly StrategyToolDef[]> = {
  fs: [
    {
      key: "roi",
      title: "بازده سرمایه‌گذاری",
      englishTitle: "Return on investment",
      definitionAndRole: "بازده سرمایه‌گذاری نشان می‌دهد سرمایه به‌کاررفته چه سودی ساخته است. در SPACE این عامل توان مالی را برای حمله یا دفاع مشخص می‌کند.",
    },
    {
      key: "liquidity",
      title: "نقدینگی",
      englishTitle: "Liquidity",
      definitionAndRole: "نقدینگی توان پرداخت تعهدات کوتاه‌مدت را نشان می‌دهد. نقدینگی ضعیف حتی استراتژی جذاب را در عمل متوقف می‌کند.",
    },
    {
      key: "cash_flow",
      title: "جریان نقد",
      englishTitle: "Cash flow",
      definitionAndRole: "جریان نقد پایداری عملیات را جدا از سود حسابداری نشان می‌دهد. استراتژی رشد معمولاً به جریان نقد قابل اتکا نیاز دارد.",
    },
    {
      key: "leverage",
      title: "اهرم مالی",
      englishTitle: "Leverage",
      definitionAndRole: "اهرم مالی وابستگی به بدهی را نشان می‌دهد. اهرم بالا آزادی حرکت استراتژیک را کم می‌کند.",
    },
    {
      key: "working_capital",
      title: "سرمایه در گردش",
      englishTitle: "Working capital",
      definitionAndRole: "سرمایه در گردش فاصله میان خرید، تولید و وصول را پوشش می‌دهد. کمبود آن رشد فروش را پرریسک می‌کند.",
    },
  ],
  is: [
    {
      key: "growth_potential",
      title: "پتانسیل رشد",
      englishTitle: "Growth potential",
      definitionAndRole: "پتانسیل رشد صنعت نشان می‌دهد تقاضا هنوز جا برای توسعه دارد یا بازار به بلوغ رسیده است.",
    },
    {
      key: "profit_potential",
      title: "پتانسیل سود",
      englishTitle: "Profit potential",
      definitionAndRole: "پتانسیل سود حاشیه متعارف صنعت را نشان می‌دهد. صنعت کم‌سود حتی با سهم بالا جذابیت کمی دارد.",
    },
    {
      key: "financial_stability",
      title: "ثبات مالی صنعت",
      englishTitle: "Financial stability",
      definitionAndRole: "ثبات مالی صنعت نشان می‌دهد بازیگران اصلی می‌توانند شوک هزینه و تقاضا را تحمل کنند.",
    },
    {
      key: "resource_utilization",
      title: "بهره‌برداری از منابع",
      englishTitle: "Resource utilization",
      definitionAndRole: "بهره‌برداری از منابع ظرفیت استفاده‌نشده یا گلوگاه صنعت را نشان می‌دهد و روی شدت رقابت اثر دارد.",
    },
    {
      key: "ease_of_entry",
      title: "سهولت ورود",
      englishTitle: "Ease of entry",
      definitionAndRole: "سهولت ورود تهدید تازه‌وارد را نشان می‌دهد. ورود آسان قوت صنعت را از دید بازیگر فعلی کم می‌کند.",
    },
  ],
  es: [
    {
      key: "tech_change",
      title: "نرخ تغییر فناوری",
      englishTitle: "Technological change",
      definitionAndRole: "تغییر سریع فناوری برنامه‌های بلند را بی‌اعتبار می‌کند و ثبات محیط را پایین می‌آورد.",
    },
    {
      key: "inflation",
      title: "نرخ تورم",
      englishTitle: "Inflation rate",
      definitionAndRole: "تورم بالا قیمت‌گذاری، موجودی و قراردادها را بی‌ثبات می‌کند و امتیاز ثبات محیط را منفی‌تر می‌کند.",
    },
    {
      key: "demand_variability",
      title: "نوسان تقاضا",
      englishTitle: "Demand variability",
      definitionAndRole: "نوسان تقاضا پیش‌بینی فروش و ظرفیت را سخت می‌کند و نیاز به استراتژی انطباقی را بالا می‌برد.",
    },
    {
      key: "competitive_pressure",
      title: "فشار رقابتی",
      englishTitle: "Competitive pressure",
      definitionAndRole: "فشار رقابتی شدت جنگ قیمت، تبلیغ و نوآوری را نشان می‌دهد و ثبات محیط را کاهش می‌دهد.",
    },
    {
      key: "price_elasticity",
      title: "کشش قیمتی تقاضا",
      englishTitle: "Price elasticity of demand",
      definitionAndRole: "کشش قیمتی بالا یعنی مشتری با تغییر قیمت سریع جابه‌جا می‌شود و محیط فروش بی‌ثبات‌تر است.",
    },
  ],
  ca: [
    {
      key: "market_share",
      title: "سهم بازار",
      englishTitle: "Market share",
      definitionAndRole: "سهم بازار قدرت نسبی در برابر رقبا را نشان می‌دهد. سهم پایین مزیت رقابتی را ضعیف‌تر می‌کند.",
    },
    {
      key: "product_quality",
      title: "کیفیت محصول",
      englishTitle: "Product quality",
      definitionAndRole: "کیفیت محصول دلیل پرداخت و وفاداری مشتری است. کیفیت ناپایدار مزیت رقابتی را فرسایش می‌دهد.",
    },
    {
      key: "customer_loyalty",
      title: "وفاداری مشتری",
      englishTitle: "Customer loyalty",
      definitionAndRole: "وفاداری مشتری هزینه جذب مجدد را کم می‌کند. وفاداری ضعیف یعنی مزیت رقابتی شکننده است.",
    },
    {
      key: "knowhow",
      title: "دانش فنی",
      englishTitle: "Technological know-how",
      definitionAndRole: "دانش فنی قابلیت ساخت پیشنهاد متمایز را نشان می‌دهد. وابستگی به دانش دیگران مزیت را کم می‌کند.",
    },
    {
      key: "supplier_control",
      title: "کنترل تأمین‌کنندگان",
      englishTitle: "Control over suppliers",
      definitionAndRole: "کنترل تأمین مواد و خدمات کلیدی هزینه و کیفیت را پایدار می‌کند. وابستگی بالا مزیت رقابتی را منفی‌تر می‌کند.",
    },
  ],
};

export const spaceQuadrantLabels = {
  aggressive: "تهاجمی",
  conservative: "محافظه‌کارانه",
  defensive: "تدافعی",
  competitive: "رقابتی",
} as const;
export type SpaceQuadrant = keyof typeof spaceQuadrantLabels;

export const ieBandLabels = {
  weak: "ضعیف",
  average: "متوسط",
  strong: "قوی",
} as const;
export type IeBand = keyof typeof ieBandLabels;

export const ieZoneLabels = {
  grow: "ساخت و رشد",
  hold: "حفظ و نگهداری",
  harvest: "برداشت و رهاسازی",
} as const;
export type IeZone = keyof typeof ieZoneLabels;

export const gsmGrowthRates = ["fast", "slow"] as const;
export type GsmGrowthRate = (typeof gsmGrowthRates)[number];
export const gsmGrowthLabels = { fast: "سریع", slow: "کند" } as const;

export const gsmPositions = ["strong", "weak"] as const;
export type GsmPosition = (typeof gsmPositions)[number];
export const gsmPositionLabels = { strong: "قوی", weak: "ضعیف" } as const;

export const gsmQuadrantStrategies = {
  1: ["توسعه بازار", "رسوخ در بازار", "توسعه محصول", "یکپارچگی عمودی یا افقی"],
  2: ["توسعه بازار", "رسوخ در بازار", "توسعه محصول", "یکپارچگی افقی", "واگذاری یا تصفیه در صورت نیاز"],
  3: ["کاهش دامنه فعالیت", "تنوع هم‌مرکز یا افقی", "واگذاری", "تصفیه"],
  4: ["تنوع هم‌مرکز", "تنوع افقی", "تنوع خوشه‌ای", "سرمایه‌گذاری مشترک"],
} as const;

export const fivePKeys = ["plan", "pattern", "position", "perspective", "ploy"] as const;
export type FivePKey = (typeof fivePKeys)[number];
export const fivePCatalog: Record<FivePKey, StrategyToolDef> = {
  plan: {
    key: "plan",
    title: "برنامه",
    englishTitle: "Plan",
    definitionAndRole:
      "استراتژی به‌مثابه برنامه یعنی مسیر آگاهانه‌ای که پیش از اقدام نوشته می‌شود. این لنز برای مدیر مشخص می‌کند کدام تصمیم‌ها باید مکتوب، زمان‌دار و قابل پیگیری باشند.",
  },
  pattern: {
    key: "pattern",
    title: "الگو",
    englishTitle: "Pattern",
    definitionAndRole:
      "استراتژی به‌مثابه الگو یعنی ثبات رفتار در طول زمان، حتی اگر در برنامه نیامده باشد. دیدن الگو کمک می‌کند استراتژی واقعی سازمان از شعار جدا شود.",
  },
  position: {
    key: "position",
    title: "موضع",
    englishTitle: "Position",
    definitionAndRole:
      "استراتژی به‌مثابه موضع یعنی جای مشخص در بازار نسبت به مشتری و رقیب. این لنز جایگاه محصول، کانال و بخش هدف را به هم وصل می‌کند.",
  },
  perspective: {
    key: "perspective",
    title: "دیدگاه",
    englishTitle: "Perspective",
    definitionAndRole:
      "استراتژی به‌مثابه دیدگاه یعنی نگاه مشترک سازمان به جهان و روش کار. فرهنگ، کیفیت و شیوه تصمیم‌گیری بخشی از همین دیدگاه‌اند.",
  },
  ploy: {
    key: "ploy",
    title: "ترفند",
    englishTitle: "Ploy",
    definitionAndRole:
      "استراتژی به‌مثابه ترفند یعنی حرکت مشخص برای فریب یا غافلگیری رقیب. این لنز تاکتیکی است و باید با اخلاق کسب‌وکار و پایداری برند سازگار بماند.",
  },
};

export const deliberateEmergentLevels = [1, 2, 3, 4, 5] as const;
export type DeliberateEmergentLevel = (typeof deliberateEmergentLevels)[number];
export const deliberateEmergentLabels = {
  1: "کاملاً برنامه‌ریزی‌شده",
  2: "عمدتاً برنامه‌ریزی‌شده",
  3: "ترکیبی متعادل",
  4: "عمدتاً نوظهور و انطباقی",
  5: "کاملاً نوظهور و انطباقی",
} as const;

export const mintzbergSchoolKeys = [
  "design",
  "planning",
  "positioning",
  "entrepreneurial",
  "cognitive",
  "learning",
  "power",
  "cultural",
  "environmental",
  "configuration",
] as const;
export type MintzbergSchoolKey = (typeof mintzbergSchoolKeys)[number];

export const mintzbergSchoolGroups = [
  {
    key: "prescriptive",
    title: "مکاتب تجویزی",
    englishTitle: "Prescriptive schools",
    schools: ["design", "planning", "positioning"] as const,
  },
  {
    key: "descriptive",
    title: "مکاتب توصیفی",
    englishTitle: "Descriptive schools",
    schools: [
      "entrepreneurial",
      "cognitive",
      "learning",
      "power",
      "cultural",
      "environmental",
    ] as const,
  },
  {
    key: "integrative",
    title: "مکتب ترکیبی",
    englishTitle: "Integrative school",
    schools: ["configuration"] as const,
  },
] as const;

export const mintzbergSchools: Record<MintzbergSchoolKey, StrategyToolDef> = {
  design: {
    key: "design",
    title: "مکتب طراحی",
    englishTitle: "Design school",
    definitionAndRole:
      "مکتب طراحی استراتژی را تطبیق قوت و ضعف داخلی با فرصت و تهدید بیرونی می‌داند. فرض اصلی این است که مدیرعامل تصویر یکپارچه می‌سازد. وقتی سازمان کوچک است و یک ذهن می‌تواند کل کسب‌وکار را ببیند، این مکتب کاربرد دارد.",
  },
  planning: {
    key: "planning",
    title: "مکتب برنامه‌ریزی",
    englishTitle: "Planning school",
    definitionAndRole:
      "مکتب برنامه‌ریزی استراتژی را فرایند رسمی هدف، بودجه و برنامه عملیاتی می‌داند. فرض اصلی امکان پیش‌بینی و تجزیه کار است. در محیط نسبتاً باثبات و سازمان چندلایه کاربرد دارد.",
  },
  positioning: {
    key: "positioning",
    title: "مکتب جایگاه‌یابی",
    englishTitle: "Positioning school",
    definitionAndRole:
      "مکتب جایگاه‌یابی استراتژی را انتخاب موقعیت قابل دفاع در صنعت می‌داند. فرض اصلی این است که تحلیل ساختار رقابت، انتخاب ژنریک را هدایت می‌کند. وقتی داده بازار و رقبا در دسترس است کاربرد دارد.",
  },
  entrepreneurial: {
    key: "entrepreneurial",
    title: "مکتب کارآفرینانه",
    englishTitle: "Entrepreneurial school",
    definitionAndRole:
      "مکتب کارآفرینانه استراتژی را چشم‌انداز شخصی بنیان‌گذار می‌داند. فرض اصلی نقش شهود و اراده رهبر است. در کسب‌وکار نوپا یا سازمان وابسته به یک رهبر کاربرد دارد.",
  },
  cognitive: {
    key: "cognitive",
    title: "مکتب شناختی",
    englishTitle: "Cognitive school",
    definitionAndRole:
      "مکتب شناختی استراتژی را نقشه ذهنی تصمیم‌گیرنده می‌داند. فرض اصلی محدودیت ادراک و سوگیری است. وقتی مدیر باید فرض‌های پنهان خود را بازبینی کند کاربرد دارد.",
  },
  learning: {
    key: "learning",
    title: "مکتب یادگیری",
    englishTitle: "Learning school",
    definitionAndRole:
      "مکتب یادگیری استراتژی را حاصل آزمون، خطا و اصلاح تدریجی می‌داند. فرض اصلی این است که جهان پیچیده‌تر از آن است که یک‌باره طراحی شود. در بازار متلاطم کاربرد دارد.",
  },
  power: {
    key: "power",
    title: "مکتب قدرت",
    englishTitle: "Power school",
    definitionAndRole:
      "مکتب قدرت استراتژی را نتیجه چانه‌زنی داخلی و ائتلاف بیرونی می‌داند. فرض اصلی نقش منافع و نفوذ است. وقتی چند ذی‌نفع قوی روی تصمیم اثر دارند کاربرد دارد.",
  },
  cultural: {
    key: "cultural",
    title: "مکتب فرهنگی",
    englishTitle: "Cultural school",
    definitionAndRole:
      "مکتب فرهنگی استراتژی را بازتاب باورها و عادت‌های مشترک سازمان می‌داند. فرض اصلی دشواری تغییر فرهنگ است. وقتی مزیت از شیوه کار جمعی می‌آید کاربرد دارد.",
  },
  environmental: {
    key: "environmental",
    title: "مکتب محیطی",
    englishTitle: "Environmental school",
    definitionAndRole:
      "مکتب محیطی استراتژی را واکنش به فشار محیط می‌داند. فرض اصلی محدودیت انتخاب آزاد سازمان است. وقتی مقررات، تأمین یا شوک بازار دست مدیر را می‌بندد کاربرد دارد.",
  },
  configuration: {
    key: "configuration",
    title: "مکتب پیکربندی",
    englishTitle: "Configuration school",
    definitionAndRole:
      "مکتب پیکربندی سازمان را در دوره‌های ثبات و جهش تحول می‌بیند. فرض اصلی این است که استراتژی در هر دوره یک ترکیب منسجم است و بعد باید بازپیکربندی شود. در نقاط عطف رشد کاربرد دارد.",
  },
};

const noteText = z.string().trim().max(2000, "این متن نباید بیشتر از ۲۰۰۰ نویسه باشد.");
const shortText = z.string().trim().max(160, "این متن نباید بیشتر از ۱۶۰ نویسه باشد.");
const sourceUrlText = z
  .string()
  .trim()
  .max(500)
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "لینک منبع باید با http یا https شروع شود.");
const sourceUrlsSchema = z.array(sourceUrlText).max(5, "حداکثر ۵ لینک منبع مجاز است.");
const sourceNoteText = z.string().trim().max(280, "توضیح منبع نباید بیشتر از ۲۸۰ نویسه باشد.");
const updatedAtUtcSchema = z
  .string()
  .trim()
  .refine((value) => isUtcInstant(value), "زمان ثبت باید رشته UTC معتبر باشد.");

const sourceFieldsSchema = {
  sourceType: strategySourceTypeSchema.optional(),
  sourceUrls: sourceUrlsSchema.optional(),
  sourceNote: sourceNoteText.optional(),
  updatedAtUtc: updatedAtUtcSchema.optional(),
};

const score1to10 = z.number().int().min(1).max(10);
const score1to5 = z.number().int().min(1).max(5);

export type StoredStrategySegment = {
  id: string;
  name: string;
  scores: Record<SegmentationCriterionKey, number>;
  note?: string;
} & Partial<StrategySourceMeta>;

export type StoredGeScore = {
  segmentId: string;
  attractiveness: number;
  strength: number;
};

export type StoredBcgProduct = {
  name: string;
  quadrant: BcgQuadrant;
  note?: string;
};

export type StoredSpaceFactor = {
  key: string;
  score: number;
  note?: string;
};

export type StoredIeFactor = {
  name: string;
  weight: number;
  rating: number;
};

export type StoredMintzbergSchool = {
  key: MintzbergSchoolKey;
  fit: number;
  note?: string;
} & Partial<StrategySourceMeta>;

export type StoredStrategyData = {
  enabledTools: StrategyToolKey[];
  foundations?: {
    vision: string;
    mission: string;
    values: string;
    goals: string;
    planningLevel: PlanningLevel | "";
    timeHorizon: TimeHorizon | "";
  } & Partial<StrategySourceMeta>;
  segmentation?: {
    segments: StoredStrategySegment[];
  } & Partial<StrategySourceMeta>;
  targeting?: {
    coveragePattern: CoveragePattern | "";
    coverageApproach: CoverageApproach | "";
    geScores: StoredGeScore[];
    pvp: { personal: number; value: number; profitability: number };
    bcgProducts: StoredBcgProduct[];
  } & Partial<StrategySourceMeta>;
  positioning?: {
    usp: string;
    statement: string;
    valuePrice: ValuePricePosition | "";
    strategyClock: StrategyClockPosition | "";
    clockNote: string;
  } & Partial<StrategySourceMeta>;
  generic?: {
    direction: GenericDirection | "";
    narrative: string;
  } & Partial<StrategySourceMeta>;
  competitive?: {
    role: CompetitiveRole | "";
    offensive: OffensiveTactic[];
    defensive: DefensiveTactic[];
    note: string;
  } & Partial<StrategySourceMeta>;
  swot?: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
    so: string;
    wo: string;
    st: string;
    wt: string;
  } & Partial<StrategySourceMeta>;
  space?: {
    factors: Record<SpaceDimension, StoredSpaceFactor[]>;
  } & Partial<StrategySourceMeta>;
  ie?: {
    ifeScore: number | null;
    efeScore: number | null;
    ifeFactors: StoredIeFactor[];
    efeFactors: StoredIeFactor[];
  } & Partial<StrategySourceMeta>;
  gsm?: {
    growth: GsmGrowthRate | "";
    position: GsmPosition | "";
  } & Partial<StrategySourceMeta>;
  fiveP?: {
    selected: FivePKey[];
    notes: Partial<Record<FivePKey, string>>;
  } & Partial<StrategySourceMeta>;
  deliberateEmergent?: {
    level: DeliberateEmergentLevel;
    note: string;
  } & Partial<StrategySourceMeta>;
  schools?: {
    items: StoredMintzbergSchool[];
  } & Partial<StrategySourceMeta>;
};

export type StrategyJson =
  | string
  | number
  | boolean
  | null
  | StrategyJson[]
  | { [key: string]: StrategyJson };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function coerceText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function coerceSourceType(value: unknown): StrategySourceType {
  return strategySourceTypeSchema.safeParse(value).success
    ? (value as StrategySourceType)
    : "manual";
}

export function compactStrategySourceUrls(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const urls: string[] = [];
  for (const item of values) {
    if (typeof item !== "string") continue;
    const parsed = sourceUrlText.safeParse(item);
    if (!parsed.success) continue;
    if (urls.includes(parsed.data)) continue;
    urls.push(parsed.data);
    if (urls.length === 5) break;
  }
  return urls;
}

function coerceSource(value: Record<string, unknown>): StrategySourceMeta {
  const sourceUrls = compactStrategySourceUrls(value.sourceUrls);
  const sourceNote = coerceText(value.sourceNote, 280);
  const updatedAtUtc =
    typeof value.updatedAtUtc === "string" && isUtcInstant(value.updatedAtUtc.trim())
      ? value.updatedAtUtc.trim()
      : undefined;
  return {
    sourceType: coerceSourceType(value.sourceType),
    ...(sourceUrls.length > 0 ? { sourceUrls } : {}),
    ...(sourceNote ? { sourceNote } : {}),
    ...(updatedAtUtc ? { updatedAtUtc } : {}),
  };
}

function coerceInt(value: unknown, min: number, max: number): number | null {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isInteger(number) || number < min || number > max) return null;
  return number;
}

function coerceNumber(value: unknown, min: number, max: number): number | null {
  const number = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(number) || number < min || number > max) return null;
  return number;
}

function includesKey<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

export function strategySourceTone(sourceType: StrategySourceType): string {
  if (sourceType === "ai_research") return "bg-info-soft text-info";
  if (sourceType === "web_report") return "bg-success-soft text-success";
  return "bg-muted text-muted-foreground";
}

export function formatStrategyNumberFa(value: number, digits = 2): string {
  return value.toLocaleString("fa-IR", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : digits,
    maximumFractionDigits: digits,
  });
}

export function findStrategyTool(key: string) {
  return strategyTools.find((tool) => tool.key === key) ?? null;
}

export function strategyItemMatchesQuery(
  item: { key: string; title: string; englishTitle?: string; definitionAndRole?: string },
  query: string,
): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [item.key, item.title, item.englishTitle ?? "", item.definitionAndRole ?? ""]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}

export function weightedSegmentScore(scores: Partial<Record<SegmentationCriterionKey, number>>): number | null {
  let total = 0;
  let weightSum = 0;
  for (const criterion of segmentationCriteria) {
    const score = scores[criterion.key];
    if (typeof score !== "number" || score < 1 || score > 10) continue;
    total += score * criterion.weight;
    weightSum += criterion.weight;
  }
  if (weightSum === 0) return null;
  return total / weightSum;
}

export function rankSegments(
  segments: Array<{ id: string; name: string; scores: Partial<Record<SegmentationCriterionKey, number>> }>,
): Array<{ id: string; name: string; score: number; rank: number }> {
  const scored = segments
    .map((segment) => {
      const score = weightedSegmentScore(segment.scores);
      return score === null ? null : { id: segment.id, name: segment.name, score };
    })
    .filter((item): item is { id: string; name: string; score: number } => item !== null)
    .sort((left, right) => right.score - left.score);

  return scored.map((item, index) => ({ ...item, rank: index + 1 }));
}

function geBand(score: number): "low" | "medium" | "high" {
  if (score <= 2) return "low";
  if (score === 3) return "medium";
  return "high";
}

export function geCell(attractiveness: number, strength: number): {
  row: number;
  col: number;
  zone: GeZone;
} {
  const attr = geBand(attractiveness);
  const str = geBand(strength);
  const row = attr === "high" ? 0 : attr === "medium" ? 1 : 2;
  const col = str === "high" ? 0 : str === "medium" ? 1 : 2;
  const zone: GeZone =
    (attr === "high" && str !== "low") || (attr === "medium" && str === "high")
      ? "invest"
      : (attr === "low" && str === "low") || (attr === "low" && str === "medium") || (attr === "medium" && str === "low")
        ? "harvest"
        : "selective";
  return { row, col, zone };
}

export function pvpAverage(pvp: { personal: number; value: number; profitability: number }): number | null {
  const values = [pvp.personal, pvp.value, pvp.profitability].filter(
    (value) => Number.isFinite(value) && value >= 1 && value <= 10,
  );
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function averageSpaceDimension(factors: StoredSpaceFactor[], dimension: SpaceDimension): number | null {
  const scores = factors
    .map((factor) => factor.score)
    .filter((score) =>
      dimension === "fs" || dimension === "is" ? score >= 1 && score <= 6 : score <= -1 && score >= -6,
    );
  if (scores.length === 0) return null;
  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}

export function calculateSpace(factors: Record<SpaceDimension, StoredSpaceFactor[]>): {
  averages: Record<SpaceDimension, number | null>;
  x: number | null;
  y: number | null;
  quadrant: SpaceQuadrant | null;
} {
  const averages = {
    fs: averageSpaceDimension(factors.fs, "fs"),
    is: averageSpaceDimension(factors.is, "is"),
    es: averageSpaceDimension(factors.es, "es"),
    ca: averageSpaceDimension(factors.ca, "ca"),
  };
  if (averages.fs === null || averages.is === null || averages.es === null || averages.ca === null) {
    return { averages, x: null, y: null, quadrant: null };
  }
  const x = averages.ca + averages.is;
  const y = averages.fs + averages.es;
  const quadrant: SpaceQuadrant =
    x >= 0 && y >= 0 ? "aggressive" : x < 0 && y >= 0 ? "conservative" : x < 0 && y < 0 ? "defensive" : "competitive";
  return { averages, x, y, quadrant };
}

export function weightedIeScore(factors: StoredIeFactor[]): number | null {
  const usable = factors.filter(
    (factor) => factor.weight > 0 && factor.rating >= 1 && factor.rating <= 4 && factor.name.trim(),
  );
  if (usable.length === 0) return null;
  const weightSum = usable.reduce((sum, factor) => sum + factor.weight, 0);
  if (weightSum <= 0) return null;
  return usable.reduce((sum, factor) => sum + factor.weight * factor.rating, 0) / weightSum;
}

export function resolveIeScores(ie: NonNullable<StoredStrategyData["ie"]>): {
  ife: number | null;
  efe: number | null;
} {
  return {
    ife: weightedIeScore(ie.ifeFactors) ?? ie.ifeScore,
    efe: weightedIeScore(ie.efeFactors) ?? ie.efeScore,
  };
}

export function ieBand(score: number): IeBand {
  if (score < 2) return "weak";
  if (score < 3) return "average";
  return "strong";
}

export function ieCell(ife: number, efe: number): { cell: number; zone: IeZone; ifeBand: IeBand; efeBand: IeBand } {
  const ifeBandValue = ieBand(ife);
  const efeBandValue = ieBand(efe);
  const row = ifeBandValue === "strong" ? 0 : ifeBandValue === "average" ? 1 : 2;
  const col = efeBandValue === "strong" ? 0 : efeBandValue === "average" ? 1 : 2;
  const cell = row * 3 + col + 1;
  const zone: IeZone = cell === 1 || cell === 2 || cell === 4 ? "grow" : cell === 3 || cell === 5 || cell === 7 ? "hold" : "harvest";
  return { cell, zone, ifeBand: ifeBandValue, efeBand: efeBandValue };
}

export function gsmQuadrant(growth: GsmGrowthRate, position: GsmPosition): 1 | 2 | 3 | 4 {
  if (growth === "fast" && position === "strong") return 1;
  if (growth === "fast" && position === "weak") return 2;
  if (growth === "slow" && position === "weak") return 3;
  return 4;
}

export function emptyStrategyForm(): StrategyForm {
  return {
    enabledTools: Object.fromEntries(strategyToolKeys.map((key) => [key, false])) as Record<StrategyToolKey, boolean>,
    foundations: {
      vision: "",
      mission: "",
      values: "",
      goals: "",
      planningLevel: "",
      timeHorizon: "",
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    segments: [],
    targeting: {
      coveragePattern: "",
      coverageApproach: "",
      geScores: [],
      pvp: { personal: 0, value: 0, profitability: 0 },
      bcgProducts: [],
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    positioning: {
      usp: "",
      statement: "",
      valuePrice: "",
      strategyClock: "",
      clockNote: "",
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    generic: { direction: "", narrative: "", sourceType: "manual", sourceUrls: [], sourceNote: "" },
    competitive: {
      role: "",
      offensive: [],
      defensive: [],
      note: "",
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    swot: {
      strengths: "",
      weaknesses: "",
      opportunities: "",
      threats: "",
      so: "",
      wo: "",
      st: "",
      wt: "",
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    space: {
      factors: {
        fs: spaceFactors.fs.map((factor) => ({ key: factor.key, selected: false, score: 0, note: "" })),
        is: spaceFactors.is.map((factor) => ({ key: factor.key, selected: false, score: 0, note: "" })),
        es: spaceFactors.es.map((factor) => ({ key: factor.key, selected: false, score: 0, note: "" })),
        ca: spaceFactors.ca.map((factor) => ({ key: factor.key, selected: false, score: 0, note: "" })),
      },
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    ie: {
      ifeScore: "",
      efeScore: "",
      ifeFactors: [],
      efeFactors: [],
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    gsm: { growth: "", position: "", sourceType: "manual", sourceUrls: [], sourceNote: "" },
    fiveP: {
      selected: Object.fromEntries(fivePKeys.map((key) => [key, false])) as Record<FivePKey, boolean>,
      notes: Object.fromEntries(fivePKeys.map((key) => [key, ""])) as Record<FivePKey, string>,
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    deliberateEmergent: {
      level: 3,
      note: "",
      sourceType: "manual",
      sourceUrls: [],
      sourceNote: "",
    },
    schools: Object.fromEntries(
      mintzbergSchoolKeys.map((key) => [
        key,
        { selected: false, fit: 0, note: "", sourceType: "manual" as const, sourceUrls: [] as string[], sourceNote: "" },
      ]),
    ) as unknown as StrategyForm["schools"],
    segmentationSource: { sourceType: "manual", sourceUrls: [], sourceNote: "" },
  };
}

export type StrategySourceForm = {
  sourceType: StrategySourceType;
  sourceUrls: string[];
  sourceNote: string;
  updatedAtUtc?: string;
};

export type StrategySegmentForm = {
  id: string;
  name: string;
  scores: Record<SegmentationCriterionKey, number>;
  note: string;
};

export type StrategyForm = {
  enabledTools: Record<StrategyToolKey, boolean>;
  foundations: {
    vision: string;
    mission: string;
    values: string;
    goals: string;
    planningLevel: PlanningLevel | "";
    timeHorizon: TimeHorizon | "";
  } & StrategySourceForm;
  segments: StrategySegmentForm[];
  segmentationSource: StrategySourceForm;
  targeting: {
    coveragePattern: CoveragePattern | "";
    coverageApproach: CoverageApproach | "";
    geScores: StoredGeScore[];
    pvp: { personal: number; value: number; profitability: number };
    bcgProducts: StoredBcgProduct[];
  } & StrategySourceForm;
  positioning: {
    usp: string;
    statement: string;
    valuePrice: ValuePricePosition | "";
    strategyClock: StrategyClockPosition | "";
    clockNote: string;
  } & StrategySourceForm;
  generic: { direction: GenericDirection | ""; narrative: string } & StrategySourceForm;
  competitive: {
    role: CompetitiveRole | "";
    offensive: OffensiveTactic[];
    defensive: DefensiveTactic[];
    note: string;
  } & StrategySourceForm;
  swot: {
    strengths: string;
    weaknesses: string;
    opportunities: string;
    threats: string;
    so: string;
    wo: string;
    st: string;
    wt: string;
  } & StrategySourceForm;
  space: {
    factors: Record<SpaceDimension, Array<{ key: string; selected: boolean; score: number; note: string }>>;
  } & StrategySourceForm;
  ie: {
    ifeScore: string;
    efeScore: string;
    ifeFactors: StoredIeFactor[];
    efeFactors: StoredIeFactor[];
  } & StrategySourceForm;
  gsm: { growth: GsmGrowthRate | ""; position: GsmPosition | "" } & StrategySourceForm;
  fiveP: {
    selected: Record<FivePKey, boolean>;
    notes: Record<FivePKey, string>;
  } & StrategySourceForm;
  deliberateEmergent: { level: DeliberateEmergentLevel; note: string } & StrategySourceForm;
  schools: Record<
    MintzbergSchoolKey,
    { selected: boolean; fit: number; note: string } & StrategySourceForm
  >;
};

const sourceFormSchema = z.object({
  sourceType: strategySourceTypeSchema,
  sourceUrls: sourceUrlsSchema,
  sourceNote: sourceNoteText,
  updatedAtUtc: updatedAtUtcSchema.optional(),
});

export const strategyFormSchema = z.object({
  enabledTools: z.record(z.enum(strategyToolKeys), z.boolean()),
  foundations: z
    .object({
      vision: noteText,
      mission: noteText,
      values: noteText,
      goals: noteText,
      planningLevel: z.union([z.enum(planningLevels), z.literal("")]),
      timeHorizon: z.union([z.enum(timeHorizons), z.literal("")]),
    })
    .and(sourceFormSchema),
  segments: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        name: shortText.min(1, "نام بخش بازار را وارد کنید."),
        scores: z.record(z.enum(segmentationCriteria.map((item) => item.key) as [SegmentationCriterionKey, ...SegmentationCriterionKey[]]), z.number().int().min(0).max(10)),
        note: noteText,
      }),
    )
    .max(12, "حداکثر ۱۲ بخش بازار مجاز است."),
  segmentationSource: sourceFormSchema,
  targeting: z
    .object({
      coveragePattern: z.union([z.enum(coveragePatterns), z.literal("")]),
      coverageApproach: z.union([z.enum(coverageApproaches), z.literal("")]),
      geScores: z.array(
        z.object({
          segmentId: z.string(),
          attractiveness: z.number().int().min(0).max(5),
          strength: z.number().int().min(0).max(5),
        }),
      ),
      pvp: z.object({
        personal: z.number().int().min(0).max(10),
        value: z.number().int().min(0).max(10),
        profitability: z.number().int().min(0).max(10),
      }),
      bcgProducts: z.array(
        z.object({
          name: shortText,
          quadrant: z.enum(bcgQuadrants),
          note: noteText.optional(),
        }),
      ),
    })
    .and(sourceFormSchema),
  positioning: z
    .object({
      usp: noteText,
      statement: noteText,
      valuePrice: z.union([z.enum(valuePricePositions), z.literal("")]),
      strategyClock: z.union([z.enum(strategyClockPositions), z.literal("")]),
      clockNote: noteText,
    })
    .and(sourceFormSchema),
  generic: z
    .object({
      direction: z.union([z.enum(genericDirections), z.literal("")]),
      narrative: noteText,
    })
    .and(sourceFormSchema),
  competitive: z
    .object({
      role: z.union([z.enum(competitiveRoles), z.literal("")]),
      offensive: z.array(z.enum(offensiveTactics)),
      defensive: z.array(z.enum(defensiveTactics)),
      note: noteText,
    })
    .and(sourceFormSchema),
  swot: z
    .object({
      strengths: noteText,
      weaknesses: noteText,
      opportunities: noteText,
      threats: noteText,
      so: noteText,
      wo: noteText,
      st: noteText,
      wt: noteText,
    })
    .and(sourceFormSchema),
  space: z
    .object({
      factors: z.object({
        fs: z.array(z.object({ key: z.string(), selected: z.boolean(), score: z.number().int().min(0).max(6), note: noteText })),
        is: z.array(z.object({ key: z.string(), selected: z.boolean(), score: z.number().int().min(0).max(6), note: noteText })),
        es: z.array(z.object({ key: z.string(), selected: z.boolean(), score: z.number().int().min(-6).max(0), note: noteText })),
        ca: z.array(z.object({ key: z.string(), selected: z.boolean(), score: z.number().int().min(-6).max(0), note: noteText })),
      }),
    })
    .and(sourceFormSchema),
  ie: z
    .object({
      ifeScore: z.string(),
      efeScore: z.string(),
      ifeFactors: z.array(z.object({ name: shortText, weight: z.number().min(0).max(1), rating: z.number().min(1).max(4) })),
      efeFactors: z.array(z.object({ name: shortText, weight: z.number().min(0).max(1), rating: z.number().min(1).max(4) })),
    })
    .and(sourceFormSchema),
  gsm: z
    .object({
      growth: z.union([z.enum(gsmGrowthRates), z.literal("")]),
      position: z.union([z.enum(gsmPositions), z.literal("")]),
    })
    .and(sourceFormSchema),
  fiveP: z
    .object({
      selected: z.record(z.enum(fivePKeys), z.boolean()),
      notes: z.record(z.enum(fivePKeys), noteText),
    })
    .and(sourceFormSchema),
  deliberateEmergent: z
    .object({
      level: z.union([
        z.literal(1),
        z.literal(2),
        z.literal(3),
        z.literal(4),
        z.literal(5),
      ]),
      note: noteText,
    })
    .and(sourceFormSchema),
  schools: z.record(
    z.enum(mintzbergSchoolKeys),
    z
      .object({
        selected: z.boolean(),
        fit: z.number().int().min(0).max(5),
        note: noteText,
      })
      .and(sourceFormSchema),
  ),
});

function sourceFromForm(form: StrategySourceForm): StrategySourceMeta {
  return {
    sourceType: form.sourceType,
    ...(form.sourceUrls.length > 0 ? { sourceUrls: compactStrategySourceUrls(form.sourceUrls) } : {}),
    ...(form.sourceNote.trim() ? { sourceNote: form.sourceNote.trim() } : {}),
    ...(form.updatedAtUtc ? { updatedAtUtc: form.updatedAtUtc } : {}),
  };
}

function lines(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 12);
}

function parseOptionalScore(value: string, min: number, max: number): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const number = Number(trimmed);
  if (!Number.isFinite(number) || number < min || number > max) return null;
  return number;
}

export function compactStrategyData(form: StrategyForm): StoredStrategyData | null {
  const enabledTools = strategyToolKeys.filter((key) => form.enabledTools[key]);
  if (enabledTools.length === 0) return null;

  const stored: StoredStrategyData = { enabledTools };

  if (form.enabledTools.foundations) {
    stored.foundations = {
      vision: form.foundations.vision.trim(),
      mission: form.foundations.mission.trim(),
      values: form.foundations.values.trim(),
      goals: form.foundations.goals.trim(),
      planningLevel: form.foundations.planningLevel,
      timeHorizon: form.foundations.timeHorizon,
      ...sourceFromForm(form.foundations),
    };
  }

  if (form.enabledTools.segmentation) {
    stored.segmentation = {
      segments: form.segments
        .filter((segment) => segment.name.trim())
        .map((segment) => ({
          id: segment.id,
          name: segment.name.trim(),
          scores: Object.fromEntries(
            segmentationCriteria.map((criterion) => [criterion.key, segment.scores[criterion.key] || 0]),
          ) as Record<SegmentationCriterionKey, number>,
          ...(segment.note.trim() ? { note: segment.note.trim() } : {}),
        })),
      ...sourceFromForm(form.segmentationSource),
    };
  }

  if (form.enabledTools.targeting) {
    stored.targeting = {
      coveragePattern: form.targeting.coveragePattern,
      coverageApproach: form.targeting.coverageApproach,
      geScores: form.targeting.geScores.filter((item) => item.attractiveness >= 1 && item.strength >= 1),
      pvp: form.targeting.pvp,
      bcgProducts: form.targeting.bcgProducts.filter((item) => item.name.trim()),
      ...sourceFromForm(form.targeting),
    };
  }

  if (form.enabledTools.positioning) {
    stored.positioning = {
      usp: form.positioning.usp.trim(),
      statement: form.positioning.statement.trim(),
      valuePrice: form.positioning.valuePrice,
      strategyClock: form.positioning.strategyClock,
      clockNote: form.positioning.clockNote.trim(),
      ...sourceFromForm(form.positioning),
    };
  }

  if (form.enabledTools.generic) {
    stored.generic = {
      direction: form.generic.direction,
      narrative: form.generic.narrative.trim(),
      ...sourceFromForm(form.generic),
    };
  }

  if (form.enabledTools.competitive) {
    stored.competitive = {
      role: form.competitive.role,
      offensive: form.competitive.offensive,
      defensive: form.competitive.defensive,
      note: form.competitive.note.trim(),
      ...sourceFromForm(form.competitive),
    };
  }

  if (form.enabledTools.swot) {
    stored.swot = {
      strengths: lines(form.swot.strengths),
      weaknesses: lines(form.swot.weaknesses),
      opportunities: lines(form.swot.opportunities),
      threats: lines(form.swot.threats),
      so: form.swot.so.trim(),
      wo: form.swot.wo.trim(),
      st: form.swot.st.trim(),
      wt: form.swot.wt.trim(),
      ...sourceFromForm(form.swot),
    };
  }

  if (form.enabledTools.space) {
    stored.space = {
      factors: {
        fs: form.space.factors.fs
          .filter((factor) => factor.selected && factor.score >= 1)
          .map((factor) => ({ key: factor.key, score: factor.score, ...(factor.note.trim() ? { note: factor.note.trim() } : {}) })),
        is: form.space.factors.is
          .filter((factor) => factor.selected && factor.score >= 1)
          .map((factor) => ({ key: factor.key, score: factor.score, ...(factor.note.trim() ? { note: factor.note.trim() } : {}) })),
        es: form.space.factors.es
          .filter((factor) => factor.selected && factor.score <= -1)
          .map((factor) => ({ key: factor.key, score: factor.score, ...(factor.note.trim() ? { note: factor.note.trim() } : {}) })),
        ca: form.space.factors.ca
          .filter((factor) => factor.selected && factor.score <= -1)
          .map((factor) => ({ key: factor.key, score: factor.score, ...(factor.note.trim() ? { note: factor.note.trim() } : {}) })),
      },
      ...sourceFromForm(form.space),
    };
  }

  if (form.enabledTools.ie) {
    stored.ie = {
      ifeScore: parseOptionalScore(form.ie.ifeScore, 1, 4),
      efeScore: parseOptionalScore(form.ie.efeScore, 1, 4),
      ifeFactors: form.ie.ifeFactors.filter((factor) => factor.name.trim()),
      efeFactors: form.ie.efeFactors.filter((factor) => factor.name.trim()),
      ...sourceFromForm(form.ie),
    };
  }

  if (form.enabledTools.gsm) {
    stored.gsm = {
      growth: form.gsm.growth,
      position: form.gsm.position,
      ...sourceFromForm(form.gsm),
    };
  }

  if (form.enabledTools.five_p) {
    stored.fiveP = {
      selected: fivePKeys.filter((key) => form.fiveP.selected[key]),
      notes: Object.fromEntries(
        fivePKeys.filter((key) => form.fiveP.notes[key].trim()).map((key) => [key, form.fiveP.notes[key].trim()]),
      ),
      ...sourceFromForm(form.fiveP),
    };
  }

  if (form.enabledTools.deliberate_emergent) {
    stored.deliberateEmergent = {
      level: form.deliberateEmergent.level,
      note: form.deliberateEmergent.note.trim(),
      ...sourceFromForm(form.deliberateEmergent),
    };
  }

  if (form.enabledTools.schools) {
    stored.schools = {
      items: mintzbergSchoolKeys
        .filter((key) => form.schools[key].selected)
        .map((key) => ({
          key,
          fit: form.schools[key].fit >= 1 ? form.schools[key].fit : 3,
          ...(form.schools[key].note.trim() ? { note: form.schools[key].note.trim() } : {}),
          ...sourceFromForm(form.schools[key]),
        })),
      sourceType: "manual",
    };
  }

  return stored;
}

function sourceToForm(value: Partial<StrategySourceMeta> | undefined): StrategySourceForm {
  return {
    sourceType: value?.sourceType ?? "manual",
    sourceUrls: value?.sourceUrls ?? [],
    sourceNote: value?.sourceNote ?? "",
    ...(value?.updatedAtUtc ? { updatedAtUtc: value.updatedAtUtc } : {}),
  };
}

export function strategyDataToForm(stored: StoredStrategyData | null): StrategyForm {
  const form = emptyStrategyForm();
  if (!stored) return form;

  for (const key of stored.enabledTools) {
    form.enabledTools[key] = true;
  }

  if (stored.foundations) {
    form.foundations = { ...form.foundations, ...stored.foundations, ...sourceToForm(stored.foundations) };
  }
  if (stored.segmentation) {
    form.segments = stored.segmentation.segments.map((segment) => ({
      id: segment.id,
      name: segment.name,
      scores: {
        ...Object.fromEntries(segmentationCriteria.map((criterion) => [criterion.key, 0])),
        ...segment.scores,
      } as Record<SegmentationCriterionKey, number>,
      note: segment.note ?? "",
    }));
    form.segmentationSource = sourceToForm(stored.segmentation);
  }
  if (stored.targeting) {
    form.targeting = { ...form.targeting, ...stored.targeting, ...sourceToForm(stored.targeting) };
  }
  if (stored.positioning) {
    form.positioning = { ...form.positioning, ...stored.positioning, ...sourceToForm(stored.positioning) };
  }
  if (stored.generic) {
    form.generic = { ...form.generic, ...stored.generic, ...sourceToForm(stored.generic) };
  }
  if (stored.competitive) {
    form.competitive = { ...form.competitive, ...stored.competitive, ...sourceToForm(stored.competitive) };
  }
  if (stored.swot) {
    form.swot = {
      ...form.swot,
      strengths: stored.swot.strengths.join("\n"),
      weaknesses: stored.swot.weaknesses.join("\n"),
      opportunities: stored.swot.opportunities.join("\n"),
      threats: stored.swot.threats.join("\n"),
      so: stored.swot.so,
      wo: stored.swot.wo,
      st: stored.swot.st,
      wt: stored.swot.wt,
      ...sourceToForm(stored.swot),
    };
  }
  if (stored.space) {
    for (const dimension of spaceDimensions) {
      form.space.factors[dimension] = form.space.factors[dimension].map((factor) => {
        const saved = stored.space?.factors[dimension].find((item) => item.key === factor.key);
        return saved
          ? { ...factor, selected: true, score: saved.score, note: saved.note ?? "" }
          : factor;
      });
    }
    Object.assign(form.space, sourceToForm(stored.space));
  }
  if (stored.ie) {
    form.ie = {
      ...form.ie,
      ifeScore: stored.ie.ifeScore === null ? "" : String(stored.ie.ifeScore),
      efeScore: stored.ie.efeScore === null ? "" : String(stored.ie.efeScore),
      ifeFactors: stored.ie.ifeFactors,
      efeFactors: stored.ie.efeFactors,
      ...sourceToForm(stored.ie),
    };
  }
  if (stored.gsm) {
    form.gsm = { ...form.gsm, ...stored.gsm, ...sourceToForm(stored.gsm) };
  }
  if (stored.fiveP) {
    for (const key of fivePKeys) {
      form.fiveP.selected[key] = stored.fiveP.selected.includes(key);
      form.fiveP.notes[key] = stored.fiveP.notes[key] ?? "";
    }
    Object.assign(form.fiveP, sourceToForm(stored.fiveP));
  }
  if (stored.deliberateEmergent) {
    form.deliberateEmergent = {
      ...form.deliberateEmergent,
      ...stored.deliberateEmergent,
      ...sourceToForm(stored.deliberateEmergent),
    };
  }
  if (stored.schools) {
    for (const item of stored.schools.items) {
      form.schools[item.key] = {
        selected: true,
        fit: item.fit,
        note: item.note ?? "",
        ...sourceToForm(item),
      };
    }
  }
  return form;
}

function coerceStringList(value: unknown): string[] {
  if (typeof value === "string") return lines(value);
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean).slice(0, 12);
}

export function parseStoredStrategyData(value: unknown): StoredStrategyData | null {
  if (value == null || !isRecord(value)) return null;

  const enabledTools = Array.isArray(value.enabledTools)
    ? value.enabledTools.filter((item): item is StrategyToolKey => includesKey(strategyToolKeys, item))
    : [];

  const stored: StoredStrategyData = { enabledTools };

  if (isRecord(value.foundations)) {
    stored.foundations = {
      vision: coerceText(value.foundations.vision, 2000),
      mission: coerceText(value.foundations.mission, 2000),
      values: coerceText(value.foundations.values, 2000),
      goals: coerceText(value.foundations.goals, 2000),
      planningLevel: includesKey(planningLevels, value.foundations.planningLevel) ? value.foundations.planningLevel : "",
      timeHorizon: includesKey(timeHorizons, value.foundations.timeHorizon) ? value.foundations.timeHorizon : "",
      ...coerceSource(value.foundations),
    };
    if (!stored.enabledTools.includes("foundations")) stored.enabledTools.push("foundations");
  }

  if (isRecord(value.segmentation) && Array.isArray(value.segmentation.segments)) {
    const segments: StoredStrategySegment[] = [];
    for (const raw of value.segmentation.segments) {
      if (!isRecord(raw)) continue;
      const name = coerceText(raw.name, 160);
      if (!name) continue;
      const scores = Object.fromEntries(
        segmentationCriteria.map((criterion) => [
          criterion.key,
          coerceInt(isRecord(raw.scores) ? raw.scores[criterion.key] : undefined, 1, 10) ?? 0,
        ]),
      ) as Record<SegmentationCriterionKey, number>;
      segments.push({
        id: coerceText(raw.id, 80) || name,
        name,
        scores,
        ...(coerceText(raw.note, 2000) ? { note: coerceText(raw.note, 2000) } : {}),
        ...coerceSource(raw),
      });
    }
    stored.segmentation = { segments, ...coerceSource(value.segmentation) };
    if (!stored.enabledTools.includes("segmentation")) stored.enabledTools.push("segmentation");
  }

  if (isRecord(value.targeting)) {
    const geScores: StoredGeScore[] = [];
    if (Array.isArray(value.targeting.geScores)) {
      for (const raw of value.targeting.geScores) {
        if (!isRecord(raw)) continue;
        const attractiveness = coerceInt(raw.attractiveness, 1, 5);
        const strength = coerceInt(raw.strength, 1, 5);
        const segmentId = coerceText(raw.segmentId, 80);
        if (!segmentId || attractiveness === null || strength === null) continue;
        geScores.push({ segmentId, attractiveness, strength });
      }
    }
    const bcgProducts: StoredBcgProduct[] = [];
    if (Array.isArray(value.targeting.bcgProducts)) {
      for (const raw of value.targeting.bcgProducts) {
        if (!isRecord(raw) || !includesKey(bcgQuadrants, raw.quadrant)) continue;
        const name = coerceText(raw.name, 160);
        if (!name) continue;
        bcgProducts.push({
          name,
          quadrant: raw.quadrant,
          ...(coerceText(raw.note, 2000) ? { note: coerceText(raw.note, 2000) } : {}),
        });
      }
    }
    const pvpRaw = isRecord(value.targeting.pvp) ? value.targeting.pvp : {};
    stored.targeting = {
      coveragePattern: includesKey(coveragePatterns, value.targeting.coveragePattern) ? value.targeting.coveragePattern : "",
      coverageApproach: includesKey(coverageApproaches, value.targeting.coverageApproach) ? value.targeting.coverageApproach : "",
      geScores,
      pvp: {
        personal: coerceInt(pvpRaw.personal, 1, 10) ?? 0,
        value: coerceInt(pvpRaw.value, 1, 10) ?? 0,
        profitability: coerceInt(pvpRaw.profitability, 1, 10) ?? 0,
      },
      bcgProducts,
      ...coerceSource(value.targeting),
    };
    if (!stored.enabledTools.includes("targeting")) stored.enabledTools.push("targeting");
  }

  if (isRecord(value.positioning)) {
    stored.positioning = {
      usp: coerceText(value.positioning.usp, 2000),
      statement: coerceText(value.positioning.statement, 2000),
      valuePrice: includesKey(valuePricePositions, value.positioning.valuePrice) ? value.positioning.valuePrice : "",
      strategyClock: includesKey(strategyClockPositions, value.positioning.strategyClock) ? value.positioning.strategyClock : "",
      clockNote: coerceText(value.positioning.clockNote, 2000),
      ...coerceSource(value.positioning),
    };
    if (!stored.enabledTools.includes("positioning")) stored.enabledTools.push("positioning");
  }

  if (isRecord(value.generic)) {
    stored.generic = {
      direction: includesKey(genericDirections, value.generic.direction) ? value.generic.direction : "",
      narrative: coerceText(value.generic.narrative, 2000),
      ...coerceSource(value.generic),
    };
    if (!stored.enabledTools.includes("generic")) stored.enabledTools.push("generic");
  }

  if (isRecord(value.competitive)) {
    stored.competitive = {
      role: includesKey(competitiveRoles, value.competitive.role) ? value.competitive.role : "",
      offensive: Array.isArray(value.competitive.offensive)
        ? value.competitive.offensive.filter((item): item is OffensiveTactic => includesKey(offensiveTactics, item))
        : [],
      defensive: Array.isArray(value.competitive.defensive)
        ? value.competitive.defensive.filter((item): item is DefensiveTactic => includesKey(defensiveTactics, item))
        : [],
      note: coerceText(value.competitive.note, 2000),
      ...coerceSource(value.competitive),
    };
    if (!stored.enabledTools.includes("competitive")) stored.enabledTools.push("competitive");
  }

  if (isRecord(value.swot)) {
    stored.swot = {
      strengths: coerceStringList(value.swot.strengths),
      weaknesses: coerceStringList(value.swot.weaknesses),
      opportunities: coerceStringList(value.swot.opportunities),
      threats: coerceStringList(value.swot.threats),
      so: coerceText(value.swot.so, 2000),
      wo: coerceText(value.swot.wo, 2000),
      st: coerceText(value.swot.st, 2000),
      wt: coerceText(value.swot.wt, 2000),
      ...coerceSource(value.swot),
    };
    if (!stored.enabledTools.includes("swot")) stored.enabledTools.push("swot");
  }

  if (isRecord(value.space) && isRecord(value.space.factors)) {
    const factors = { fs: [] as StoredSpaceFactor[], is: [] as StoredSpaceFactor[], es: [] as StoredSpaceFactor[], ca: [] as StoredSpaceFactor[] };
    for (const dimension of spaceDimensions) {
      const rawList = value.space.factors[dimension];
      if (!Array.isArray(rawList)) continue;
      const allowed = new Set(spaceFactors[dimension].map((factor) => factor.key));
      for (const raw of rawList) {
        if (!isRecord(raw) || typeof raw.key !== "string" || !allowed.has(raw.key)) continue;
        const score =
          dimension === "fs" || dimension === "is"
            ? coerceInt(raw.score, 1, 6)
            : coerceInt(raw.score, -6, -1);
        if (score === null) continue;
        factors[dimension].push({
          key: raw.key,
          score,
          ...(coerceText(raw.note, 280) ? { note: coerceText(raw.note, 280) } : {}),
        });
      }
    }
    stored.space = { factors, ...coerceSource(value.space) };
    if (!stored.enabledTools.includes("space")) stored.enabledTools.push("space");
  }

  if (isRecord(value.ie)) {
    const readFactors = (raw: unknown): StoredIeFactor[] => {
      if (!Array.isArray(raw)) return [];
      const factors: StoredIeFactor[] = [];
      for (const item of raw) {
        if (!isRecord(item)) continue;
        const name = coerceText(item.name, 160);
        const weight = coerceNumber(item.weight, 0, 1);
        const rating = coerceNumber(item.rating, 1, 4);
        if (!name || weight === null || rating === null) continue;
        factors.push({ name, weight, rating });
      }
      return factors;
    };
    stored.ie = {
      ifeScore: coerceNumber(value.ie.ifeScore, 1, 4),
      efeScore: coerceNumber(value.ie.efeScore, 1, 4),
      ifeFactors: readFactors(value.ie.ifeFactors),
      efeFactors: readFactors(value.ie.efeFactors),
      ...coerceSource(value.ie),
    };
    if (!stored.enabledTools.includes("ie")) stored.enabledTools.push("ie");
  }

  if (isRecord(value.gsm)) {
    stored.gsm = {
      growth: includesKey(gsmGrowthRates, value.gsm.growth) ? value.gsm.growth : "",
      position: includesKey(gsmPositions, value.gsm.position) ? value.gsm.position : "",
      ...coerceSource(value.gsm),
    };
    if (!stored.enabledTools.includes("gsm")) stored.enabledTools.push("gsm");
  }

  const fivePRaw = isRecord(value.fiveP) ? value.fiveP : isRecord(value.five_p) ? value.five_p : null;
  if (fivePRaw) {
    stored.fiveP = {
      selected: Array.isArray(fivePRaw.selected)
        ? fivePRaw.selected.filter((item): item is FivePKey => includesKey(fivePKeys, item))
        : [],
      notes: (() => {
        const notes = isRecord(fivePRaw.notes) ? fivePRaw.notes : null;
        if (!notes) return {};
        return Object.fromEntries(
          fivePKeys
            .filter((key) => coerceText(notes[key], 2000))
            .map((key) => [key, coerceText(notes[key], 2000)]),
        );
      })(),
      ...coerceSource(fivePRaw),
    };
    if (!stored.enabledTools.includes("five_p")) stored.enabledTools.push("five_p");
  }

  if (isRecord(value.deliberateEmergent) || isRecord(value.deliberate_emergent)) {
    const raw = (isRecord(value.deliberateEmergent) ? value.deliberateEmergent : value.deliberate_emergent) as Record<string, unknown>;
    const level = coerceInt(raw.level, 1, 5);
    if (level !== null) {
      stored.deliberateEmergent = {
        level: level as DeliberateEmergentLevel,
        note: coerceText(raw.note, 2000),
        ...coerceSource(raw),
      };
      if (!stored.enabledTools.includes("deliberate_emergent")) stored.enabledTools.push("deliberate_emergent");
    }
  }

  if (isRecord(value.schools) && Array.isArray(value.schools.items)) {
    const items: StoredMintzbergSchool[] = [];
    for (const raw of value.schools.items) {
      if (!isRecord(raw) || !includesKey(mintzbergSchoolKeys, raw.key)) continue;
      items.push({
        key: raw.key,
        fit: coerceInt(raw.fit, 1, 5) ?? 3,
        ...(coerceText(raw.note, 2000) ? { note: coerceText(raw.note, 2000) } : {}),
        ...coerceSource(raw),
      });
    }
    stored.schools = { items, ...coerceSource(value.schools) };
    if (!stored.enabledTools.includes("schools")) stored.enabledTools.push("schools");
  }

  return stored.enabledTools.length > 0 ? stored : null;
}

export function hasFilledStrategyData(stored: StoredStrategyData | null | undefined): boolean {
  return Boolean(stored && stored.enabledTools.length > 0);
}

export function strategyDataToJson(value: StoredStrategyData | null): StrategyJson {
  return value === null ? null : (JSON.parse(JSON.stringify(value)) as StrategyJson);
}

export function summarizeStrategyData(stored: StoredStrategyData | null | undefined): string {
  if (!hasFilledStrategyData(stored) || !stored) return "استراتژی ساخت‌یافته ثبت نشده است.";

  const linesOut: string[] = ["چکیده استراتژی و جایگاه‌یابی:"];
  if (stored.foundations) {
    linesOut.push(`چشم‌انداز: ${stored.foundations.vision || "ثبت نشده"}`);
    linesOut.push(`مأموریت: ${stored.foundations.mission || "ثبت نشده"}`);
    if (stored.foundations.planningLevel) {
      linesOut.push(`سطح برنامه‌ریزی: ${planningLevelLabels[stored.foundations.planningLevel]}`);
    }
    if (stored.foundations.timeHorizon) {
      linesOut.push(`افق زمانی: ${timeHorizonLabels[stored.foundations.timeHorizon]}`);
    }
  }
  if (stored.segmentation) {
    const ranked = rankSegments(stored.segmentation.segments);
    linesOut.push(
      ranked.length === 0
        ? "اولویت بخش‌های بازار: ثبت نشده"
        : `اولویت بخش‌ها: ${ranked.map((item) => `${item.rank}. ${item.name} (${formatStrategyNumberFa(item.score)})`).join("، ")}`,
    );
  }
  if (stored.positioning) {
    linesOut.push(`USP: ${stored.positioning.usp || "ثبت نشده"}`);
    linesOut.push(`بیانیه جایگاه: ${stored.positioning.statement || "ثبت نشده"}`);
    if (stored.positioning.strategyClock) {
      linesOut.push(`ساعت استراتژی: ${strategyClockCatalog[stored.positioning.strategyClock].title}`);
    }
  }
  if (stored.generic?.direction) {
    linesOut.push(`سه‌گانه رقابتی: ${genericDirectionLabels[stored.generic.direction]}`);
  }
  if (stored.competitive?.role) {
    linesOut.push(`نقش رقابتی: ${competitiveRoleLabels[stored.competitive.role]}`);
  }
  if (stored.space) {
    const space = calculateSpace(stored.space.factors);
    if (space.quadrant && space.x !== null && space.y !== null) {
      linesOut.push(
        `SPACE: ربع ${spaceQuadrantLabels[space.quadrant]} با X=${formatStrategyNumberFa(space.x)} و Y=${formatStrategyNumberFa(space.y)}`,
      );
    }
  }
  if (stored.ie) {
    const scores = resolveIeScores(stored.ie);
    if (scores.ife !== null && scores.efe !== null) {
      const cell = ieCell(scores.ife, scores.efe);
      linesOut.push(
        `IE: خانه ${cell.cell}، ناحیه ${ieZoneLabels[cell.zone]}، IFE ${formatStrategyNumberFa(scores.ife)}، EFE ${formatStrategyNumberFa(scores.efe)}`,
      );
    }
  }
  if (stored.gsm?.growth && stored.gsm.position) {
    const quadrant = gsmQuadrant(stored.gsm.growth, stored.gsm.position);
    linesOut.push(`GSM: ربع ${quadrant} با راهبردهای ${gsmQuadrantStrategies[quadrant].join("، ")}`);
  }
  if (stored.schools?.items.length) {
    linesOut.push(
      `مکاتب مینتزبرگ: ${stored.schools.items
        .map((item) => `${mintzbergSchools[item.key].title} (تناسب ${item.fit})`)
        .join("، ")}`,
    );
  }
  if (stored.deliberateEmergent) {
    linesOut.push(`طیف برنامه‌ریزی: ${deliberateEmergentLabels[stored.deliberateEmergent.level]}`);
  }
  return linesOut.join("\n");
}

export function strategyCatalogPrompt(): string {
  return [
    ...strategyTools.map(
      (tool) => `${tool.key} | ${tool.title} | ${tool.englishTitle} | ${tool.definitionAndRole}`,
    ),
    ...mintzbergSchoolKeys.map((key) => {
      const school = mintzbergSchools[key];
      return `${school.key} | ${school.title} | ${school.englishTitle} | ${school.definitionAndRole}`;
    }),
  ].join("\n");
}

export type StrategyAiSuggestion = {
  enabledTools: StrategyToolKey[];
  foundations?: StoredStrategyData["foundations"];
  positioning?: StoredStrategyData["positioning"];
  generic?: StoredStrategyData["generic"];
  competitive?: StoredStrategyData["competitive"];
  swot?: StoredStrategyData["swot"];
  space?: StoredStrategyData["space"];
  ie?: StoredStrategyData["ie"];
  gsm?: StoredStrategyData["gsm"];
  schools?: StoredStrategyData["schools"];
  deliberateEmergent?: StoredStrategyData["deliberateEmergent"];
  fiveP?: StoredStrategyData["fiveP"];
  targeting?: StoredStrategyData["targeting"];
  segmentation?: StoredStrategyData["segmentation"];
};

export function applyStrategySuggestion(form: StrategyForm, suggestion: StrategyAiSuggestion): StrategyForm {
  const currentStored = compactStrategyData(form) ?? { enabledTools: [] as StrategyToolKey[] };
  const enabledTools = Array.from(
    new Set([...currentStored.enabledTools, ...suggestion.enabledTools]),
  );
  return strategyDataToForm({
    ...currentStored,
    ...suggestion,
    enabledTools,
    segmentation: suggestion.segmentation ?? currentStored.segmentation,
    targeting: suggestion.targeting
      ? {
          ...currentStored.targeting,
          ...suggestion.targeting,
          geScores:
            suggestion.targeting.geScores.length > 0
              ? suggestion.targeting.geScores
              : (currentStored.targeting?.geScores ?? []),
          bcgProducts:
            suggestion.targeting.bcgProducts.length > 0
              ? suggestion.targeting.bcgProducts
              : (currentStored.targeting?.bcgProducts ?? []),
          pvp:
            suggestion.targeting.pvp.personal > 0
              ? suggestion.targeting.pvp
              : (currentStored.targeting?.pvp ?? suggestion.targeting.pvp),
        }
      : currentStored.targeting,
  });
}
