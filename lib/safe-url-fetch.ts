import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

const FETCH_TIMEOUT_MS = 8_000;
const MAX_REDIRECTS = 3;
const MAX_RAW_BYTES = 400_000;
const MAX_TEXT_CHARS = 80_000;

const blockedHostnames = new Set([
  "localhost",
  "localhost.localdomain",
  "metadata.google.internal",
  "metadata.google.com",
]);

export type SafeUrlFetchResult =
  | { ok: true; url: string; text: string }
  | { ok: false; url: string; message: string };

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  const nums = parts.map((part) => Number(part));
  if (nums.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return null;
  }
  return ((nums[0]! << 24) >>> 0) + (nums[1]! << 16) + (nums[2]! << 8) + nums[3]!;
}

function inCidr(ip: string, base: string, bits: number): boolean {
  const value = ipv4ToInt(ip);
  const network = ipv4ToInt(base);
  if (value === null || network === null) return false;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return (value & mask) === (network & mask);
}

function mappedIpv4(ip: string): string | null {
  const normalized = ip.toLowerCase();
  if (normalized.startsWith("::ffff:")) {
    const tail = normalized.slice(7);
    return isIP(tail) === 4 ? tail : null;
  }
  return null;
}

export function isPrivateIp(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    return (
      inCidr(ip, "0.0.0.0", 8) ||
      inCidr(ip, "10.0.0.0", 8) ||
      inCidr(ip, "100.64.0.0", 10) ||
      inCidr(ip, "127.0.0.0", 8) ||
      inCidr(ip, "169.254.0.0", 16) ||
      inCidr(ip, "172.16.0.0", 12) ||
      inCidr(ip, "192.168.0.0", 16) ||
      inCidr(ip, "198.18.0.0", 15) ||
      ip === "255.255.255.255"
    );
  }

  if (version === 6) {
    const mapped = mappedIpv4(ip);
    if (mapped) return isPrivateIp(mapped);
    const normalized = ip.toLowerCase();
    return (
      normalized === "::" ||
      normalized === "::1" ||
      normalized.startsWith("fc") ||
      normalized.startsWith("fd") ||
      normalized.startsWith("fe80:") ||
      normalized.startsWith("ff")
    );
  }

  return true;
}

function hostnameBlocked(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/\.$/, "");
  if (!host) return true;
  if (blockedHostnames.has(host)) return true;
  if (host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    return true;
  }
  if (isIP(host) !== 0) return isPrivateIp(host);
  return false;
}

async function resolvePublicAddresses(hostname: string): Promise<string[] | null> {
  if (isIP(hostname) !== 0) {
    return isPrivateIp(hostname) ? null : [hostname];
  }

  try {
    const records = await lookup(hostname, { all: true, verbatim: true });
    if (records.length === 0) return null;
    if (records.some((record) => isPrivateIp(record.address))) return null;
    return records.map((record) => record.address);
  } catch {
    return null;
  }
}

export function parsePublicHttpUrl(value: string): URL | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    if (hostnameBlocked(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

export function extractVisibleText(raw: string, contentType: string): string {
  const type = contentType.toLowerCase();
  let text = raw;
  if (type.includes("html") || /<html|<body|<div|<p[\s>]/i.test(raw)) {
    text = raw
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ");
  }
  return decodeBasicEntities(text).replace(/\s+/g, " ").trim().slice(0, MAX_TEXT_CHARS);
}

async function readLimitedBody(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) {
    const fallback = await response.text();
    return fallback.slice(0, MAX_RAW_BYTES);
  }

  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < MAX_RAW_BYTES) {
    const { done, value } = await reader.read();
    if (done || !value) break;
    const remaining = MAX_RAW_BYTES - total;
    chunks.push(value.byteLength > remaining ? value.slice(0, remaining) : value);
    total += Math.min(value.byteLength, remaining);
    if (value.byteLength > remaining) break;
  }
  try {
    await reader.cancel();
  } catch {
    // The stream may already be closed after a truncated read.
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

async function fetchOnce(url: URL): Promise<Response> {
  return fetch(url, {
    method: "GET",
    redirect: "manual",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: {
      Accept: "text/html,application/xhtml+xml,text/plain,application/json;q=0.9,*/*;q=0.1",
      "User-Agent": "AssistantDashboardMacroResearch/1.0",
    },
  });
}

export async function fetchPublicUrlText(rawUrl: string): Promise<SafeUrlFetchResult> {
  const original = rawUrl.trim();
  let current = parsePublicHttpUrl(original);
  if (!current) {
    return {
      ok: false,
      url: original,
      message: `لینک «${original}» نامعتبر است یا به نشانی داخلی اشاره می‌کند.`,
    };
  }

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const addresses = await resolvePublicAddresses(current.hostname);
      if (!addresses) {
        return {
          ok: false,
          url: original,
          message: `لینک «${original}» به نشانی خصوصی یا غیرقابل دسترس اشاره می‌کند.`,
        };
      }

      const response = await fetchOnce(current);
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          return {
            ok: false,
            url: original,
            message: `لینک «${original}» تغییر مسیر نامعتبر داشت.`,
          };
        }
        const next = parsePublicHttpUrl(new URL(location, current).toString());
        if (!next) {
          return {
            ok: false,
            url: original,
            message: `لینک «${original}» به نشانی غیرمجاز هدایت شد.`,
          };
        }
        current = next;
        continue;
      }

      if (!response.ok) {
        return {
          ok: false,
          url: original,
          message: `خواندن لینک «${original}» با وضعیت ${response.status} ناموفق بود.`,
        };
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (
        contentType.includes("pdf") ||
        contentType.includes("octet-stream") ||
        contentType.startsWith("image/") ||
        contentType.startsWith("audio/") ||
        contentType.startsWith("video/")
      ) {
        return {
          ok: false,
          url: original,
          message: `لینک «${original}» متن قابل استخراج ندارد. متن گزارش را در کادر جایگزین قرار دهید.`,
        };
      }

      const raw = await readLimitedBody(response);
      const text = extractVisibleText(raw, contentType);
      if (text.length < 40) {
        return {
          ok: false,
          url: original,
          message: `از لینک «${original}» متن کافی استخراج نشد. متن گزارش را در کادر جایگزین قرار دهید.`,
        };
      }

      return { ok: true, url: current.toString(), text };
    }

    return {
      ok: false,
      url: original,
      message: `لینک «${original}» بیش از حد تغییر مسیر داشت.`,
    };
  } catch (error) {
    const timedOut =
      error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return {
      ok: false,
      url: original,
      message: timedOut
        ? `خواندن لینک «${original}» بیش از ۸ ثانیه طول کشید.`
        : `خواندن لینک «${original}» انجام نشد.`,
    };
  }
}
