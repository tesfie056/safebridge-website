"use client";

import { useState, type FormEvent } from "react";
import { TextLink } from "@/components/TextLink";
import {
  CONTACT_NOT_SENT_FALLBACK,
  CONTACT_SENT_MESSAGE,
  validateContact,
  type ContactErrors,
} from "@/lib/contact";
import { site } from "@/lib/site";

const inputClass =
  "mt-2 w-full border border-line bg-white px-3 py-2.5 text-base text-ink focus-visible:border-pine";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [message, setMessage] = useState("");
  const [faxNumber, setFaxNumber] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const validation = validateContact({ name, email, organization, message });
    if (!validation.ok) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: validation.value.name,
          email: validation.value.email,
          organization: validation.value.organization ?? "",
          message: validation.value.message,
          faxNumber,
        }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (isDelivered(data)) {
        setResult({ tone: "ok", text: data.message });
        setName("");
        setEmail("");
        setOrganization("");
        setMessage("");
        return;
      }
      setResult({ tone: "warn", text: failureText(data) });
    } catch {
      setResult({ tone: "warn", text: CONTACT_NOT_SENT_FALLBACK });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-5" aria-describedby="contact-note">
      <p id="contact-note" className="text-sm leading-6 text-muted">
        This form is a business inquiry. It is not an agreement to receive text messages. Text
        message choices are on{" "}
        <TextLink href="/sms-consent">SMS Notification Preferences</TextLink>.
      </p>
      <div className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="fax-number">Fax</label>
        <input
          id="fax-number"
          name="faxNumber"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={faxNumber}
          onChange={(event) => setFaxNumber(event.target.value)}
        />
      </div>
      <div>
        <label htmlFor="contact-name" className="text-sm font-semibold text-navy">
          Name (required)
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={errors.name ? true : undefined}
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          className={inputClass}
        />
        {errors.name ? (
          <p id="contact-name-error" className="mt-2 text-sm text-danger">
            {errors.name}
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="contact-email" className="text-sm font-semibold text-navy">
          Email (required)
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          className={inputClass}
        />
        {errors.email ? (
          <p id="contact-email-error" className="mt-2 text-sm text-danger">
            {errors.email}
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="contact-organization" className="text-sm font-semibold text-navy">
          Organization (optional)
        </label>
        <input
          id="contact-organization"
          name="organization"
          type="text"
          autoComplete="organization"
          value={organization}
          onChange={(event) => setOrganization(event.target.value)}
          aria-invalid={errors.organization ? true : undefined}
          aria-describedby={errors.organization ? "contact-organization-error" : undefined}
          className={inputClass}
        />
        {errors.organization ? (
          <p id="contact-organization-error" className="mt-2 text-sm text-danger">
            {errors.organization}
          </p>
        ) : null}
      </div>
      <div>
        <label htmlFor="contact-message" className="text-sm font-semibold text-navy">
          Message (required)
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={6}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-error" : "contact-message-hint"}
          className={inputClass}
        />
        <p id="contact-message-hint" className="mt-2 text-sm text-muted">
          Include enough detail for us to reply. 10 to 4000 characters.
        </p>
        {errors.message ? (
          <p id="contact-message-error" className="mt-2 text-sm text-danger">
            {errors.message}
          </p>
        ) : null}
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center justify-center bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-soft disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
      {result ? (
        <div
          role={result.tone === "ok" ? "status" : "alert"}
          className={
            result.tone === "ok"
              ? "border border-pine bg-moss px-4 py-3 text-sm leading-6 text-navy"
              : "border border-danger bg-danger-soft px-4 py-3 text-sm leading-6 text-danger"
          }
        >
          <p>{result.text}</p>
          {result.tone === "warn" ? (
            <p className="mt-2">
              <a className="underline" href={`mailto:${site.email}`}>
                Email {site.email}
              </a>
            </p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}

function isDelivered(value: unknown): value is { delivered: true; message: string } {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return record.delivered === true && record.message === CONTACT_SENT_MESSAGE;
}

function failureText(value: unknown): string {
  if (!value || typeof value !== "object") return CONTACT_NOT_SENT_FALLBACK;
  const record = value as Record<string, unknown>;
  if (record.delivered !== false || typeof record.message !== "string") return CONTACT_NOT_SENT_FALLBACK;
  if (record.message.length === 0 || record.message.length > 500) return CONTACT_NOT_SENT_FALLBACK;
  return record.message;
}
