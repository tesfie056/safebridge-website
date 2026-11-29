import { site } from "@/lib/site";

export const CONTACT_SENT_MESSAGE =
  "Your message was sent to SafeBridge Transit LLC. We will reply to the email address you entered.";

export const CONTACT_NOT_SENT_FALLBACK = `Your message was not sent. Your entries are still in the form. Please try again, or email ${site.email} directly.`;

export type ContactFields = {
  name: string;
  email: string;
  organization: string;
  subject: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export type ValidContact = {
  name: string;
  email: string;
  organization: string | null;
  subject: string;
  message: string;
};

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

function collapseLine(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function hasControlChars(value: string): boolean {
  return /[\u0000-\u001F\u007F<>]/.test(value);
}

export function validateContact(
  input: ContactFields,
): { ok: true; value: ValidContact } | { ok: false; errors: ContactErrors } {
  const errors: ContactErrors = {};
  const name = collapseLine(input.name);
  const email = collapseLine(input.email);
  const organization = collapseLine(input.organization);
  const subject = collapseLine(input.subject);
  const message = input.message.trim();

  if (name.length < 2 || name.length > 80 || hasControlChars(name)) {
    errors.name = "Enter your name using 2 to 80 characters.";
  } else if (!/^[\p{L} .'-]+$/u.test(name) || !/[\p{L}]/u.test(name)) {
    errors.name = "Enter your name using letters, spaces, apostrophes, or hyphens.";
  }

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email) || hasControlChars(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (organization.length > 120 || hasControlChars(organization)) {
    errors.organization = "Organization must be 120 characters or fewer.";
  }

  if (subject.length < 2 || subject.length > 120 || hasControlChars(subject)) {
    errors.subject = "Enter a subject using 2 to 120 characters.";
  }

  const linkCount = message.match(/https?:\/\/|www\./gi)?.length ?? 0;
  if (message.length < 10 || message.length > 4000 || message.includes("\u0000")) {
    errors.message = "Enter a message between 10 and 4000 characters.";
  } else if (linkCount > 3) {
    errors.message = "Use no more than three links in your message.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name,
      email,
      organization: organization.length > 0 ? organization : null,
      subject,
      message,
    },
  };
}

export function contactNotSentMessage(): string {
  return CONTACT_NOT_SENT_FALLBACK;
}
