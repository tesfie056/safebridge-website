"use client";

import { useState, type FormEvent } from "react";
import { TextLink } from "@/components/TextLink";
import {
  SMS_DISCLOSURE_VERSION,
  smsConsentLabel,
  smsNotSubscribed,
  smsSubscribedMessage,
} from "@/lib/disclosures";
import { parseUsPhone } from "@/lib/phone";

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

    if (!consent) {
      setResult({
        tone: "neutral",
        text: "The box is unchecked, so you are not subscribed. Your phone number was not submitted.",
      });
      return;
    }

    const parsed = parseUsPhone(phone);
    if (!parsed) {
      setPhoneError("Enter a valid United States mobile number, including the area code.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch("/api/sms-consent", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          phone: parsed,
          consent: true,
          disclosureVersion: SMS_DISCLOSURE_VERSION,
          faxNumber,
        }),
      });
      const data: unknown = await response.json().catch(() => null);
      const phoneLast4 = parsed.slice(-4);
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
          Mobile number
        </label>
        <input
          id="sms-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          spellCheck={false}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          aria-invalid={phoneError ? true : undefined}
          aria-describedby={phoneError ? "sms-phone-hint sms-phone-error" : "sms-phone-hint"}
          className={inputClass}
        />
        <p id="sms-phone-hint" className="mt-2 text-sm leading-6 text-muted">
          United States mobile number. It is submitted only if the box below is checked.
        </p>
        {phoneError ? (
          <p id="sms-phone-error" className="mt-2 text-sm text-danger">
            {phoneError}
          </p>
        ) : null}
      </div>
      <div className="border border-line bg-white p-4">
        <label htmlFor="sms-consent" className="flex items-start gap-3 text-sm leading-6 text-ink">
          <input
            id="sms-consent"
            name="smsConsent"
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 accent-pine"
          />
          <span>{smsConsentLabel}</span>
        </label>
      </div>
      <p className="text-sm leading-6 text-ink">
        Read the <TextLink href="/privacy">Privacy Policy</TextLink> and the{" "}
        <TextLink href="/terms">Terms and Conditions</TextLink>. Checking the box is permission for
        these text messages only. It is not acceptance of a purchase, and it is separate from those
        pages.
      </p>
      <p className="text-sm leading-6 text-muted">
        You can use the rest of this website without checking the box. You are subscribed only if
        this page confirms it.
      </p>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center justify-center bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save preference"}
      </button>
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
