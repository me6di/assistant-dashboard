export function logServerError(error: unknown, fallback: string): string {
  console.error(error);
  return fallback;
}
