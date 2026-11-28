import "server-only";

type Delivery =
  | { ok: true }
  | { ok: false; reason: "unconfigured" | "rejected" };

const PUBLIC_ENV_KEYS = [
  "NEXT_PUBLIC_CONTACT_WEBHOOK_URL",
  "NEXT_PUBLIC_CONTACT_WEBHOOK_SECRET",
] as const;

function publicEnvLeak(): boolean {
  return PUBLIC_ENV_KEYS.some((key) => Boolean(process.env[key]));
}

function allowedEndpoint(raw: string | undefined): URL | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }

  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  const https = url.protocol === "https:";
  const devHttp = url.protocol === "http:" && local && process.env.NODE_ENV !== "production";
  if (!https && !devHttp) return null;
  if (url.username || url.password) return null;
  if (url.pathname === "/api/sms-consent" || url.pathname === "/api/contact") return null;
  return url;
}

/**
 * POST a JSON record to an owner-configured endpoint.
 * Returns ok only when that endpoint responds with a 2xx status.
 * An unset or invalid endpoint is unconfigured, never a successful write.
 */
export async function deliver(
  urlEnv: "CONTACT_WEBHOOK_URL",
  secretEnv: "CONTACT_WEBHOOK_SECRET",
  payload: unknown,
): Promise<Delivery> {
  if (publicEnvLeak()) return { ok: false, reason: "unconfigured" };

  const endpoint = allowedEndpoint(process.env[urlEnv]);
  if (!endpoint) return { ok: false, reason: "unconfigured" };

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  const secret = process.env[secretEnv];
  if (secret) headers.Authorization = `Bearer ${secret}`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!response.ok) return { ok: false, reason: "rejected" };
    return { ok: true };
  } catch {
    return { ok: false, reason: "rejected" };
  }
}
