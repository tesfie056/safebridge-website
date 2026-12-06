import { continuedWithoutSmsMessage } from "./disclosures";
import { parseUsPhone } from "./phone";

export type SmsConsentDecision =
  | { outcome: "no_consent" }
  | { outcome: "version_mismatch" }
  | { outcome: "invalid_phone" }
  | { outcome: "store"; phoneE164: string };

/**
 * Decide whether a request may create a consent record.
 * An unchecked or missing checkbox never stores a number, even if one was sent.
 */
export function assessSmsConsent(
  body: Record<string, unknown>,
  expectedVersion: string,
): SmsConsentDecision {
  if (body.consent !== true) return { outcome: "no_consent" };
  if (body.disclosureVersion !== expectedVersion) return { outcome: "version_mismatch" };
  const phoneE164 = parseUsPhone(typeof body.phone === "string" ? body.phone : "");
  if (!phoneE164) return { outcome: "invalid_phone" };
  return { outcome: "store", phoneE164 };
}

export type SmsFormPlan =
  | { action: "continue_without_sms" }
  | { action: "need_phone" }
  | { action: "subscribe"; phoneE164: string };

/** Client plan for the subscribe button. Consent must be checked before a number is required. */
export function planSmsForm(input: { consent: boolean; phone: string }): SmsFormPlan {
  if (!input.consent) return { action: "continue_without_sms" };
  const phoneE164 = parseUsPhone(input.phone);
  if (!phoneE164) return { action: "need_phone" };
  return { action: "subscribe", phoneE164 };
}

export function buildConsentItem(input: {
  phoneE164: string;
  consentedAt: string;
  source: string;
  disclosureVersion: string;
}) {
  return {
    pk: `PHONE#${input.phoneE164}`,
    sk: `CONSENT#${input.consentedAt}`,
    phoneE164: input.phoneE164,
    consentStatus: "opted_in" as const,
    consentedAt: input.consentedAt,
    source: input.source,
    disclosureVersion: input.disclosureVersion,
  };
}

/** Continue without SMS never submits a number and never records consent. */
export function continueWithoutSms(): {
  recorded: false;
  phoneSubmitted: false;
  message: string;
} {
  return {
    recorded: false,
    phoneSubmitted: false,
    message: continuedWithoutSmsMessage,
  };
}
