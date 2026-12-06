import assert from "node:assert/strict";
import test from "node:test";
import {
  SMS_DISCLOSURE_VERSION,
  continuedWithoutSmsMessage,
  smsConsentLabel,
  smsProgram,
  smsTermsStatements,
} from "./disclosures.ts";
import { assessSmsConsent, continueWithoutSms, planSmsForm } from "./sms-consent.ts";

const version = SMS_DISCLOSURE_VERSION;

test("disclosure version changed with the consent wording", () => {
  assert.equal(version, "2026-12-05.1");
});

test("terms and the checkbox contain the toll-free disclosures", () => {
  const terms = smsTermsStatements.join(" ");
  for (const sentence of [
    "Program name: SafeBridge Transit.",
    "Transactional account and platform service notifications.",
    "Message frequency varies.",
    "Message and data rates may apply.",
    "SMS participation is voluntary.",
    "Consent is not required to purchase or use services.",
    "Reply STOP to unsubscribe.",
    "Reply HELP for assistance.",
    "Customer support: info@safebridgetransit.com.",
    "Carriers are not liable for delayed or undelivered messages.",
    "Mobile information will not be shared with third parties or affiliates for marketing or promotional purposes.",
    "Text messaging originator opt-in data and consent will not be shared with third parties, except processors necessary to operate the messaging service, subject to applicable requirements.",
  ]) {
    const haystack = `${terms} ${smsConsentLabel} ${smsProgram.noShare} ${smsProgram.originatorOptIn}`;
    assert.match(haystack, new RegExp(sentence.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
  assert.match(smsConsentLabel, /SafeBridge Transit is the sender/);
  assert.match(smsConsentLabel, /This checkbox is optional/);
  assert.match(smsConsentLabel, /not acceptance of the Terms and Conditions or the Privacy Policy/);
});

test("an unchecked box does not become a consent record, even with a phone number", () => {
  const decision = assessSmsConsent(
    { consent: false, phone: "2025550100", disclosureVersion: version },
    version,
  );
  assert.deepEqual(decision, { outcome: "no_consent" });
  const missing = assessSmsConsent({ phone: "2025550100", disclosureVersion: version }, version);
  assert.equal(missing.outcome, "no_consent");
});

test("a checked box stores only a valid mobile number at the current disclosure version", () => {
  assert.deepEqual(
    assessSmsConsent({ consent: true, phone: "(202) 555-0100", disclosureVersion: version }, version),
    { outcome: "store", phoneE164: "+12025550100" },
  );
  assert.equal(
    assessSmsConsent({ consent: true, phone: "", disclosureVersion: version }, version).outcome,
    "invalid_phone",
  );
  assert.equal(
    assessSmsConsent({ consent: true, phone: "2025550100", disclosureVersion: "old" }, version)
      .outcome,
    "version_mismatch",
  );
});

test("continue without SMS submits nothing", () => {
  const outcome = continueWithoutSms();
  assert.equal(outcome.recorded, false);
  assert.equal(outcome.phoneSubmitted, false);
  assert.equal(outcome.message, continuedWithoutSmsMessage);
  assert.match(outcome.message, /no consent record was created/i);
});

test("the subscribe button ignores a typed number until the box is checked", () => {
  assert.deepEqual(planSmsForm({ consent: false, phone: "2025550100" }), {
    action: "continue_without_sms",
  });
  assert.deepEqual(planSmsForm({ consent: true, phone: "" }), { action: "need_phone" });
  assert.deepEqual(planSmsForm({ consent: true, phone: "202-555-0100" }), {
    action: "subscribe",
    phoneE164: "+12025550100",
  });
});
