import { z } from "zod";

const cuid2Pattern = /^[a-z][0-9a-z]{23}$/;

export const recordIdSchema = z
  .string()
  .trim()
  .regex(cuid2Pattern, "شناسه معتبر نیست.");

export function parseRecordId(value: string): string {
  const parsed = recordIdSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "شناسه معتبر نیست.");
  }
  return parsed.data;
}
