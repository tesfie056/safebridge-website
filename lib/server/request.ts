import "server-only";

const buckets = new Map<string, { count: number; reset: number }>();

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Modest per-instance limit. This is not a substitute for durable storage. */
export function withinRateLimit(key: string, limit = 20, windowMs = 10 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

export async function readJson(request: Request): Promise<unknown | undefined> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) return undefined;
  const text = await request.text();
  if (text.length === 0 || text.length > 20000) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

export function json(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export function consentSource(request: Request): string {
  const host = request.headers.get("host") ?? "";
  if (host === "safebridgetransit.com" || host === "www.safebridgetransit.com") {
    return "https://safebridgetransit.com/sms-consent";
  }
  const origin = request.headers.get("origin");
  if (origin) return `${origin}/sms-consent`;
  return "https://safebridgetransit.com/sms-consent";
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function honeypotTripped(body: Record<string, unknown>): boolean {
  const fax = body.faxNumber;
  return typeof fax === "string" && fax.trim() !== "";
}
