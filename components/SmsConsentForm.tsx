"use client";

import { useState, type FormEvent } from "react";
import { TextLink } from "@/components/TextLink";
import {
  SMS_DISCLOSURE_VERSION,
  smsConsentLabel,
  smsNotSubscribed,
  smsSubscribedMessage,
} from "@/lib/disclosures";
import { continueWithoutSms, planSmsForm } from "@/lib/sms-consent";

const inputClass =
  "mt-2 w-full border border-line bg-white px-3 py-2.5 text-base text-ink focus-visible:border-pine";

export function SmsConsentForm() {
  const [phone, setPhone] = useState("");
  const [consent, setConsent] = useState(false);
  const [faxNumber, setFaxNumber] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ tone: "ok" | "warn" | "neutral"; text: string } | null>(
    null,
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPhoneError(null);
    setResult(null);

    const plan = planSmsForm({ consent, phone });
    if (plan.action === "continue_without_sms") {
      setResult({
        tone: "neutral",
        text: "The box is unchecked, so you are not subscribed. Your phone number was not submitted and no consent record was created.",
      });
      return;
    }
    if (plan.action === "need_phone") {
      setPhoneError("Enter a valid United States mobile number, including the area code.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/sms-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          phone: plan.phoneE164,
          consent: true,
          disclosureVersion: SMS_DISCLOSURE_VERSION,
          faxNumber,
        }),
      });
      const data: unknown = await response.json().catch(() => null);
      const phoneLast4 = plan.phoneE164.slice(-4);
      if (isRecorded(data, phoneLast4)) {
        setResult({ tone: "ok", text: data.message });
        setPhone("");
        setConsent(false);
        return;
      }
      setResult({ tone: "warn", text: failureText(data) });
    } catch {
      setResult({ tone: "warn", text: smsNotSubscribed });
    } finally {
      setPending(false);
    }
  }

  function onContinueWithoutSms() {
    const outcome = continueWithoutSms();
    setConsent(false);
    setPhone("");
    setPhoneError(null);
    setResult({ tone: "neutral", text: outcome.message });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5" aria-labelledby="consent-form-title">
      <h2 id="consent-form-title" className="font-serif text-2xl tracking-tight text-navy">
        Your preference
      </h2>
      <div className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="sms-fax">Fax</label>
        <input
          id="sms-fax"
          name="faxNumber"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={faxNumber}
          onChange={(event) => setFaxNumber(event.target.value)}
        />
      </div>
      <div>
        <label htmlFor="sms-phone" className="text-sm font-semibold text-navy">
          Mobile number (optional)
        </label>
        <input
          id="sms-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          spellCheck={false}
          required={false}
          aria-required={consent}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          aria-invalid={phoneError ? true : undefined}
          aria-describedby={phoneError ? "sms-phone-hint sms-phone-error" : "sms-phone-hint"}
          className={inputClass}
        />
        <p id="sms-phone-hint" className="mt-2 text-sm leading-6 text-muted">
          Optional. A valid United States mobile number is required only if you check the box and
          subscribe. It is not submitted if you continue without SMS.
        </p>
        {phoneError ? (
          <p id="sms-phone-error" className="mt-2 text-sm text-danger">
            {phoneError}
          </p>
        ) : null}
      </div>
      <div className="border border-line bg-white p-4">
        <p className="text-sm font-semibold text-navy">SMS consent (optional)</p>
        <label htmlFor="sms-consent" className="mt-3 flex items-start gap-3 text-sm leading-6 text-ink">
          <input
            id="sms-consent"
            name="smsConsent"
            type="checkbox"
            checked={consent}
            required={false}
            aria-required={false}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-pine"
          />
          <span>{smsConsentLabel}</span>
        </label>
        <p className="mt-3 text-sm leading-6 text-ink">
          <TextLink href="/privacy">Privacy Policy</TextLink>
          <span className="text-muted"> · </span>
          <TextLink href="/terms">Terms and Conditions</TextLink>
        </p>
      </div>
      <p className="text-sm leading-6 text-muted">
        You are subscribed only if this page confirms it. Continue without SMS does not create a
        consent record.
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onContinueWithoutSms}
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center border border-navy bg-white px-5 text-sm font-semibold text-navy hover:bg-paper disabled:cursor-not-allowed disabled:opacity-60"
        >
          Continue without SMS
        </button>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center justify-center bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving…" : "Subscribe to text messages"}
        </button>
      </div>
      {result ? (
        <div
          tabIndex={-1}
          role={result.tone === "ok" ? "status" : "alert"}
          className={
            result.tone === "ok"
              ? "border border-pine bg-moss px-4 py-3 text-sm leading-6 text-navy"
              : result.tone === "neutral"
                ? "border border-line bg-white px-4 py-3 text-sm leading-6 text-navy"
                : "border border-danger bg-danger-soft px-4 py-3 text-sm leading-6 text-danger"
          }
        >
          {result.text}
        </div>
      ) : null}
    </form>
  );
}

function isRecorded(
  value: unknown,
  phoneLast4: string,
): value is { recorded: true; message: string } {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  if (record.recorded !== true) return false;
  if (typeof record.consentedAt !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(record.consentedAt)) return false;
  if (record.phoneLast4 !== phoneLast4) return false;
  return record.message === smsSubscribedMessage(phoneLast4);
}

function failureText(value: unknown): string {
  if (!value || typeof value !== "object") return smsNotSubscribed;
  const record = value as Record<string, unknown>;
  if (record.recorded !== false || typeof record.message !== "string") return smsNotSubscribed;
  if (!record.message.startsWith("You are not subscribed.")) return smsNotSubscribed;
  if (record.message.length > 400) return smsNotSubscribed;
  return record.message;
}
