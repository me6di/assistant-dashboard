import { z } from "zod";

export const utcDatePattern = /^(\d{4})-(\d{2})-(\d{2})$/;

export function parseUtcDate(value: string): Date | null {
  const match = utcDatePattern.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

export function formatUtcDate(value: Date): string {
  if (Number.isNaN(value.getTime())) {
    throw new Error("تاریخ ذخیره‌شده معتبر نیست.");
  }

  const year = String(value.getUTCFullYear()).padStart(4, "0");
  const month = String(value.getUTCMonth() + 1).padStart(2, "0");
  const day = String(value.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatUtcDateOrNull(value: Date | null): string | null {
  if (value === null) return null;
  return formatUtcDate(value);
}

export function isUtcCalendarBeforeToday(value: Date, now: Date = new Date()): boolean {
  return formatUtcDate(value) < formatUtcDate(now);
}

export function formatUtcToday(now: Date = new Date()): string {
  return formatUtcDate(now);
}

export function addUtcCalendarDays(isoDate: string, days: number): string {
  const date = parseUtcDate(isoDate);
  if (!date || !Number.isInteger(days)) {
    throw new Error("تاریخ معتبر نیست.");
  }

  return formatUtcDate(
    new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days)),
  );
}

export function utcCalendarFromToday(days: number, now: Date = new Date()): string {
  return addUtcCalendarDays(formatUtcToday(now), days);
}

export function utcDateFromToday(days: number, now: Date = new Date()): Date {
  const date = parseUtcDate(utcCalendarFromToday(days, now));
  if (!date) {
    throw new Error("تاریخ معتبر نیست.");
  }
  return date;
}

export function utcInstantFromToday(
  days: number,
  hourUtc = 10,
  now: Date = new Date(),
): Date {
  if (!Number.isInteger(hourUtc) || hourUtc < 0 || hourUtc > 23) {
    throw new Error("ساعت معتبر نیست.");
  }

  const date = utcDateFromToday(days, now);
  return new Date(date.getTime() + hourUtc * 60 * 60 * 1000);
}

export function isUtcCalendarAfterToday(value: Date, now: Date = new Date()): boolean {
  return formatUtcDate(value) > formatUtcDate(now);
}

export function utcDateSchema(message: string) {
  return z
    .string()
    .trim()
    .regex(utcDatePattern, message)
    .refine((value) => parseUtcDate(value) !== null, message);
}

const persianUtcCalendar = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatUtcCalendar(value: string): string {
  const date = parseUtcDate(value);
  if (!date) return value;
  return persianUtcCalendar.format(date);
}

export function formatUtcCalendarOrDash(value: string | null): string {
  if (!value) return "—";
  return formatUtcCalendar(value);
}

export function formatUtcTimestamp(value: string): string {
  return persianUtcCalendar.format(new Date(value));
}

export function formatUtcDateWords(value: string): string {
  const date = parseUtcDate(value);
  if (!date) return value;
  return date.toLocaleDateString("fa-IR", { timeZone: "UTC" });
}

export function utcNowIso(now: Date = new Date()): string {
  return now.toISOString();
}

export function isUtcInstant(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) {
    return false;
  }
  return !Number.isNaN(new Date(value).getTime());
}

export function utcInstantSchema(message: string) {
  return z
    .string()
    .trim()
    .refine((value) => isUtcInstant(value), message);
}
