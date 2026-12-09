export type FeasibilityStatus = "FEASIBLE" | "RISKY" | "NOT_FEASIBLE";

export type FeasibilityInput = {
  fixedCosts: number;
  variableCostPerUnit: number;
  sellingPricePerUnit: number;
  expectedMonthlyUnits: number;
  initialInvestment: number;
};

export type FeasibilityMetrics = {
  contributionMargin: number;
  breakEvenUnits: number | null;
  breakEvenRevenue: number | null;
  monthlyNetProfit: number;
  marginOfSafetyPercent: number | null;
  paybackMonths: number | null;
  annualRoiPercent: number | null;
  status: FeasibilityStatus;
};

export type CampaignActuals = {
  actualSpend: number | null;
  actualRevenue: number | null;
  leadsCount: number | null;
  conversionsCount: number | null;
};

export type CampaignFinance = {
  roiPercent: number | null;
  roas: number | null;
  cpl: number | null;
  cac: number | null;
};

export type BreakEvenPoint = {
  units: number;
  revenue: number;
  cost: number;
};

const RISKY_MARGIN_OF_SAFETY = 20;
const RISKY_PAYBACK_MONTHS = 24;
const ZERO = BigInt(0);
const ONE = BigInt(1);
const TWO = BigInt(2);
const TWELVE = BigInt(12);
const HUNDRED = BigInt(100);

function assertFinite(value: number, message: string): void {
  if (!Number.isFinite(value)) throw new Error(message);
}

function toCents(value: number): bigint {
  assertFinite(value, "عدد مالی معتبر نیست.");
  const cents = Math.round(value * 100);
  if (!Number.isSafeInteger(cents)) throw new Error("مبلغ از محدودهٔ دقیق خارج است.");
  return BigInt(cents);
}

function toCount(value: number): bigint {
  assertFinite(value, "تعداد معتبر نیست.");
  if (value < 0) throw new Error("تعداد نمی‌تواند منفی باشد.");
  const count = Math.round(value);
  if (!Number.isSafeInteger(count)) throw new Error("تعداد از محدودهٔ دقیق خارج است.");
  return BigInt(count);
}

function centsToNumber(cents: bigint): number {
  const negative = cents < ZERO;
  const abs = negative ? -cents : cents;
  const value = Number(abs / HUNDRED) + Number(abs % HUNDRED) / 100;
  return negative ? -value : value;
}

function divideRounded(numerator: bigint, denominator: bigint): number {
  if (denominator === ZERO) throw new Error("تقسیم بر صفر.");
  const scaled = numerator * HUNDRED;
  const negative = (scaled < ZERO) !== (denominator < ZERO);
  const absNumerator = scaled < ZERO ? -scaled : scaled;
  const absDenominator = denominator < ZERO ? -denominator : denominator;
  const rounded = (absNumerator + absDenominator / TWO) / absDenominator;
  const value = Number(rounded) / 100;
  return negative ? -value : value;
}

function ceilDiv(numerator: bigint, denominator: bigint): bigint {
  if (denominator <= ZERO) throw new Error("مقسوم‌علیه باید مثبت باشد.");
  if (numerator <= ZERO) return ZERO;
  return (numerator + denominator - ONE) / denominator;
}

export function calculateFeasibilityMetrics(input: FeasibilityInput): FeasibilityMetrics {
  const priceCents = toCents(input.sellingPricePerUnit);
  const variableCents = toCents(input.variableCostPerUnit);
  const fixedCents = toCents(input.fixedCosts);
  const investmentCents = toCents(input.initialInvestment);
  const expectedUnits = toCount(input.expectedMonthlyUnits);
  const marginCents = priceCents - variableCents;
  const profitCents = expectedUnits * marginCents - fixedCents;

  if (marginCents <= ZERO) {
    return {
      contributionMargin: centsToNumber(marginCents),
      breakEvenUnits: null,
      breakEvenRevenue: null,
      monthlyNetProfit: centsToNumber(profitCents),
      marginOfSafetyPercent: null,
      paybackMonths: null,
      annualRoiPercent: null,
      status: "NOT_FEASIBLE",
    };
  }

  const breakEvenUnits = ceilDiv(fixedCents, marginCents);
  const marginOfSafetyPercent =
    expectedUnits === ZERO
      ? null
      : divideRounded((expectedUnits - breakEvenUnits) * HUNDRED, expectedUnits);
  const paybackMonths =
    profitCents <= ZERO
      ? null
      : investmentCents === ZERO
        ? 0
        : divideRounded(investmentCents, profitCents);
  const annualRoiPercent =
    investmentCents <= ZERO ? null : divideRounded(profitCents * TWELVE * HUNDRED, investmentCents);

  let status: FeasibilityStatus = "FEASIBLE";
  if (profitCents < ZERO) status = "NOT_FEASIBLE";
  else if (
    profitCents === ZERO ||
    (marginOfSafetyPercent !== null && marginOfSafetyPercent < RISKY_MARGIN_OF_SAFETY) ||
    (paybackMonths !== null && paybackMonths > RISKY_PAYBACK_MONTHS)
  ) {
    status = "RISKY";
  }

  return {
    contributionMargin: centsToNumber(marginCents),
    breakEvenUnits: Number(breakEvenUnits),
    breakEvenRevenue: centsToNumber(breakEvenUnits * priceCents),
    monthlyNetProfit: centsToNumber(profitCents),
    marginOfSafetyPercent,
    paybackMonths,
    annualRoiPercent,
    status,
  };
}

export function calculateCampaignFinance(input: CampaignActuals): CampaignFinance {
  const spend = input.actualSpend === null ? null : toCents(input.actualSpend);
  const revenue = input.actualRevenue === null ? null : toCents(input.actualRevenue);
  const leads = input.leadsCount === null ? null : toCount(input.leadsCount);
  const conversions = input.conversionsCount === null ? null : toCount(input.conversionsCount);
  const hasReturnBase = spend !== null && spend > ZERO && revenue !== null;

  return {
    roiPercent: hasReturnBase ? divideRounded((revenue - spend) * HUNDRED, spend) : null,
    roas: hasReturnBase ? divideRounded(revenue, spend) : null,
    cpl: spend !== null && leads !== null && leads > ZERO ? divideRounded(spend, leads * HUNDRED) : null,
    cac:
      spend !== null && conversions !== null && conversions > ZERO
        ? divideRounded(spend, conversions * HUNDRED)
        : null,
  };
}

export type FeasibilityAdjustment = {
  pricePercent: number;
  variablePercent: number;
  fixedPercent: number;
  unitsPercent: number;
};

function clampAdjustmentPercent(value: number): number {
  assertFinite(value, "درصد معتبر نیست.");
  const percent = Math.round(value);
  if (percent < -50 || percent > 50) throw new Error("درصد باید بین منفی ۵۰ و مثبت ۵۰ باشد.");
  return percent;
}

function scaleCents(cents: bigint, percent: number): bigint {
  const factor = BigInt(100 + percent);
  const negative = cents < ZERO;
  const abs = negative ? -cents : cents;
  const rounded = (abs * factor + HUNDRED / TWO) / HUNDRED;
  return negative ? -rounded : rounded;
}

function scaleCount(count: bigint, percent: number): bigint {
  const factor = BigInt(100 + percent);
  return (count * factor + HUNDRED / TWO) / HUNDRED;
}

export function scaleFeasibilityInput(
  input: FeasibilityInput,
  adjustment: FeasibilityAdjustment,
): FeasibilityInput {
  return {
    fixedCosts: centsToNumber(scaleCents(toCents(input.fixedCosts), clampAdjustmentPercent(adjustment.fixedPercent))),
    variableCostPerUnit: centsToNumber(
      scaleCents(toCents(input.variableCostPerUnit), clampAdjustmentPercent(adjustment.variablePercent)),
    ),
    sellingPricePerUnit: centsToNumber(
      scaleCents(toCents(input.sellingPricePerUnit), clampAdjustmentPercent(adjustment.pricePercent)),
    ),
    expectedMonthlyUnits: Number(
      scaleCount(toCount(input.expectedMonthlyUnits), clampAdjustmentPercent(adjustment.unitsPercent)),
    ),
    initialInvestment: input.initialInvestment,
  };
}

export function buildBreakEvenSeries(
  input: FeasibilityInput,
  metrics: FeasibilityMetrics,
): BreakEvenPoint[] | null {
  if (metrics.breakEvenUnits === null) return null;

  const end = Math.max(metrics.breakEvenUnits, Math.round(input.expectedMonthlyUnits), 1);
  const marks = new Set<number>([0, metrics.breakEvenUnits, end]);
  for (let step = 1; step < 4; step += 1) {
    marks.add(Math.round((end * step) / 4));
  }

  const priceCents = toCents(input.sellingPricePerUnit);
  const variableCents = toCents(input.variableCostPerUnit);
  const fixedCents = toCents(input.fixedCosts);

  return [...marks]
    .sort((left, right) => left - right)
    .map((units) => ({
      units,
      revenue: centsToNumber(BigInt(units) * priceCents),
      cost: centsToNumber(fixedCents + BigInt(units) * variableCents),
    }));
}

export function sumMoney(values: Array<number | null>): number {
  let total = ZERO;
  for (const value of values) {
    if (value === null) continue;
    total += toCents(value);
  }
  return centsToNumber(total);
}

export function averageDefined(values: Array<number | null>): number | null {
  const defined = values.filter((value): value is number => value !== null);
  if (defined.length === 0) return null;
  const scaled = defined.reduce((sum, value) => sum + BigInt(Math.round(value * 100)), ZERO);
  return divideRounded(scaled, BigInt(defined.length) * HUNDRED);
}

const decimalPattern = /^(?:\d+)(?:\.(\d+))?$/;

export function decimalToNumber(value: string): number {
  const match = decimalPattern.exec(value.trim());
  if (!match) throw new Error("مبلغ ذخیره‌شده معتبر نیست.");

  const [whole, fraction = ""] = value.trim().split(".");
  if (whole.length > 12) throw new Error("مبلغ ذخیره‌شده معتبر نیست.");

  const digits = (fraction + "00").slice(0, 2);
  let cents = BigInt(whole) * HUNDRED + BigInt(digits);
  if (fraction.length > 2 && fraction[2] >= "5") cents += ONE;
  return centsToNumber(cents);
}
