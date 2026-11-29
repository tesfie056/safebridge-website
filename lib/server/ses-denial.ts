const BUSINESS_EMAIL = "info@safebridgetransit.com";
const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const ACCESS_KEY = /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g;
const LONG_TOKEN = /[A-Za-z0-9+/]{40,}={0,2}/g;
const REQUEST_ID = /^[A-Za-z0-9-]{8,128}$/;

export type SesDenial = {
  errorName: string;
  action: string | null;
  resource: string | null;
  principal: string | null;
  requestId: string | null;
  message: string;
};

/** Fields from an SES exception that are safe to store in server logs. */
export function describeSesDenial(error: unknown): SesDenial {
  const raw = errorMessage(error);
  return {
    errorName: errorName(error) || "Error",
    action: match(raw, /perform:\s*(ses:[A-Za-z]+)/),
    resource: sanitizeArn(match(raw, /resource:\s*(arn:aws:ses:\S+)/)),
    principal: match(raw, /User:\s*(arn:aws:sts::\d{12}:\S+)/),
    requestId: requestId(error),
    message: sanitizeMessage(raw),
  };
}

export function denialLogLine(
  attempt: number,
  denial: SesDenial,
  context: { configurationSet: string | null; displayName: boolean },
): string {
  return [
    "Contact email was not accepted",
    `attempt=${attempt}`,
    `error=${token(denial.errorName)}`,
    `action=${token(denial.action ?? "unknown")}`,
    `resource=${token(denial.resource ?? "unknown")}`,
    `principal=${token(denial.principal ?? "unknown")}`,
    `requestId=${token(denial.requestId ?? "none")}`,
    `configurationSet=${token(context.configurationSet ?? "omitted")}`,
    `fromDisplayName=${context.displayName ? "true" : "false"}`,
    `message="${denial.message}"`,
  ].join(" ");
}

function errorName(error: unknown): string {
  if (!error || typeof error !== "object" || !("name" in error)) return "";
  const name = (error as { name?: unknown }).name;
  return typeof name === "string" ? name : "";
}

function errorMessage(error: unknown): string {
  if (!error || typeof error !== "object" || !("message" in error)) return "";
  const message = (error as { message?: unknown }).message;
  return typeof message === "string" ? message : "";
}

function requestId(error: unknown): string | null {
  if (!error || typeof error !== "object" || !("$metadata" in error)) return null;
  const id = (error as { $metadata?: { requestId?: unknown } }).$metadata?.requestId;
  return typeof id === "string" && REQUEST_ID.test(id) ? id : null;
}

function match(message: string, pattern: RegExp): string | null {
  const found = message.match(pattern)?.[1]?.replace(/[.,;]+$/, "") ?? "";
  return found.length > 0 ? found : null;
}

function sanitizeArn(arn: string | null): string | null {
  if (!arn) return null;
  return arn.replace(EMAIL, (email) =>
    email.toLowerCase() === BUSINESS_EMAIL ? BUSINESS_EMAIL : "[email]",
  );
}

function sanitizeMessage(message: string): string {
  return message
    .replace(EMAIL, (email) => (email.toLowerCase() === BUSINESS_EMAIL ? BUSINESS_EMAIL : "[email]"))
    .replace(ACCESS_KEY, "[key]")
    .replace(LONG_TOKEN, "[redacted]")
    .replace(/["\s]+/g, " ")
    .trim()
    .slice(0, 500);
}

function token(value: string): string {
  return value.replace(/[\s"]+/g, "");
}
