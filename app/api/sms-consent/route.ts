import { SMS_DISCLOSURE_VERSION, smsNotSubscribed, smsSubscribedMessage } from "@/lib/disclosures";
import { assessSmsConsent } from "@/lib/sms-consent";
import {
  clientIp,
  consentSource,
  honeypotTripped,
  isRecord,
  json,
  readJson,
  sameOrigin,
  withinRateLimit,
} from "@/lib/server/request";
import { storeSmsConsent } from "@/lib/server/sms-consent-store";
import { site } from "@/lib/site";

const notSubscribed = "You are not subscribed.";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return json({ recorded: false, code: "origin", message: notSubscribed }, 403);
  }

  if (!withinRateLimit(`sms:${clientIp(request)}`)) {
    return json(
      {
        recorded: false,
        code: "rate_limited",
        message: `${notSubscribed} Please wait a few minutes and try again, or email ${site.email} for help.`,
      },
      429,
    );
  }

  const body = await readJson(request);
  if (!isRecord(body)) {
    return json(
      {
        recorded: false,
        code: "validation",
        message: `${notSubscribed} The form could not be submitted.`,
      },
      400,
    );
  }

  if (honeypotTripped(body)) {
    return json(
      {
        recorded: false,
        code: "validation",
        message: `${notSubscribed} The form could not be submitted.`,
      },
      400,
    );
  }

  const decision = assessSmsConsent(body, SMS_DISCLOSURE_VERSION);
  if (decision.outcome === "no_consent") {
    return json(
      {
        recorded: false,
        code: "no_consent",
        message: "You are not subscribed. The box is unchecked, so nothing was saved.",
      },
      400,
    );
  }
  if (decision.outcome === "version_mismatch") {
    return json(
      {
        recorded: false,
        code: "version_mismatch",
        message: `${notSubscribed} Refresh this page and try again.`,
      },
      409,
    );
  }
  if (decision.outcome === "invalid_phone") {
    return json(
      {
        recorded: false,
        code: "phone",
        message: `${notSubscribed} Enter a valid United States mobile number.`,
      },
      400,
    );
  }

  const consentedAt = new Date().toISOString();
  const stored = await storeSmsConsent({
    phoneE164: decision.phoneE164,
    consentedAt,
    source: consentSource(request),
    disclosureVersion: SMS_DISCLOSURE_VERSION,
  });

  if (!stored.ok) {
    return json({ recorded: false, code: "persistence_unavailable", message: smsNotSubscribed }, 503);
  }

  const phoneLast4 = decision.phoneE164.slice(-4);
  return json(
    {
      recorded: true,
      consentedAt,
      phoneLast4,
      message: smsSubscribedMessage(phoneLast4),
    },
    200,
  );
}
