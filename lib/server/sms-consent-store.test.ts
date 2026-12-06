import assert from "node:assert/strict";
import test from "node:test";
import { buildConsentItem } from "../sms-consent.ts";
import { storeSmsConsent } from "./sms-consent-store.ts";

test("an accepted consent record has the DynamoDB key and disclosure version", () => {
  assert.deepEqual(
    buildConsentItem({
      phoneE164: "+12025550100",
      consentedAt: "2026-12-05T18:00:00.000Z",
      source: "https://safebridgetransit.com/sms-consent",
      disclosureVersion: "2026-12-05.1",
    }),
    {
      pk: "PHONE#+12025550100",
      sk: "CONSENT#2026-12-05T18:00:00.000Z",
      phoneE164: "+12025550100",
      consentStatus: "opted_in",
      consentedAt: "2026-12-05T18:00:00.000Z",
      source: "https://safebridgetransit.com/sms-consent",
      disclosureVersion: "2026-12-05.1",
    },
  );
});

test("a missing table does not write a consent record", async () => {
  const previous = process.env.SMS_CONSENT_TABLE_NAME;
  delete process.env.SMS_CONSENT_TABLE_NAME;
  try {
    const result = await storeSmsConsent({
      phoneE164: "+12025550100",
      consentedAt: "2026-12-05T18:00:00.000Z",
      source: "https://safebridgetransit.com/sms-consent",
      disclosureVersion: "2026-12-05.1",
    });
    assert.deepEqual(result, { ok: false, reason: "unconfigured" });
  } finally {
    if (previous === undefined) delete process.env.SMS_CONSENT_TABLE_NAME;
    else process.env.SMS_CONSENT_TABLE_NAME = previous;
  }
});
