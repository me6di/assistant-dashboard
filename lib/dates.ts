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
