import assert from "node:assert/strict";
import test from "node:test";
import { buildConsentItem } from "../sms-consent.ts";
import { describeConsentStorage, storeSmsConsent } from "./sms-consent-store.ts";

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

test("a missing table does not write a consent record and names that gate", async () => {
  const logs: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => {
    logs.push(args.map(String).join(" "));
  };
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
    assert.match(logs.join("\n"), /SMS consent was not stored gate=table_name table=missing/);
    assert.match(logs.join("\n"), /region=us-east-2/);
    assert.match(logs.join("\n"), /aws=not_called/);
    assert.doesNotMatch(logs.join("\n"), /2025550100|\+1/);
  } finally {
    console.error = original;
    if (previous === undefined) delete process.env.SMS_CONSENT_TABLE_NAME;
    else process.env.SMS_CONSENT_TABLE_NAME = previous;
  }
});

test("storage config targets us-east-2 even when Amplify does not set a region", () => {
  withEnv({ SMS_CONSENT_TABLE_NAME: '"safebridge-sms-consent"', AWS_REGION: "", AWS_DEFAULT_REGION: "" }, () => {
    assert.deepEqual(describeConsentStorage().gate, "ready");
    assert.equal(describeConsentStorage().table, "expected");
    assert.equal(describeConsentStorage().region, "us-east-2");
    assert.equal(describeConsentStorage().regionEnv, "missing");
  });
});

test("a public copy of the table name blocks the write without logging the value", () => {
  withEnv(
    {
      SMS_CONSENT_TABLE_NAME: "safebridge-sms-consent",
      NEXT_PUBLIC_SMS_CONSENT_TABLE_NAME: "safebridge-sms-consent",
    },
    () => {
      const description = describeConsentStorage();
      assert.equal(description.gate, "public_config");
      assert.deepEqual(description.publicKeys, ["NEXT_PUBLIC_SMS_CONSENT_TABLE_NAME"]);
    },
  );
});

function withEnv(values: Record<string, string>, run: () => void): void {
  const previous = new Map<string, string | undefined>();
  for (const [key, value] of Object.entries(values)) {
    previous.set(key, process.env[key]);
    if (value) process.env[key] = value;
    else delete process.env[key];
  }
  try {
    run();
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}
