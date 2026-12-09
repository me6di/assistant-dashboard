export function formatMoney(value: number | null): string {
  if (value === null) return "—";
  return value.toLocaleString("fa-IR", { maximumFractionDigits: 2 });
}

export function formatPercent(value: number | null): string {
  if (value === null) return "—";
  return `${value.toLocaleString("fa-IR", { maximumFractionDigits: 2 })}٪`;
}

export function formatRatio(value: number | null): string {
  if (value === null) return "—";
  return value.toLocaleString("fa-IR", { maximumFractionDigits: 2 });
}

export function formatCount(value: number | null): string {
  if (value === null) return "—";
  return value.toLocaleString("fa-IR", { maximumFractionDigits: 0 });
}

export function moneyToInput(value: number | null): string {
  if (value === null) return "";
  const cents = Math.round(value * 100);
  const whole = Math.floor(Math.abs(cents) / 100);
  const fraction = Math.abs(cents) % 100;
  if (fraction === 0) return String(whole);
  if (fraction % 10 === 0) return `${whole}.${fraction / 10}`;
  return `${whole}.${String(fraction).padStart(2, "0")}`;
}

export function countToInput(value: number | null): string {
  if (value === null) return "";
  return String(value);
}
