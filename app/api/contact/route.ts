import { connection } from "next/server";
import { CONTACT_SENT_MESSAGE, contactNotSentMessage, validateContact } from "@/lib/contact";
import { sendContactEmail } from "@/lib/server/contact-mail";
import {
  clientIp,
  honeypotTripped,
  isRecord,
  json,
  readJson,
  sameOrigin,
  withinRateLimit,
} from "@/lib/server/request";
import { site } from "@/lib/site";

const notSent = contactNotSentMessage();

export async function POST(request: Request) {
  await connection();
  if (!sameOrigin(request)) {
    return json({ delivered: false, code: "origin", message: notSent }, 403);
  }

  const ip = clientIp(request);
  if (!withinRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000)) {
    return json(
      {
        delivered: false,
        code: "rate_limited",
        message: `Your message was not sent. Please wait a few minutes and try again, or email ${site.email} directly.`,
      },
      429,
    );
  }

  const body = await readJson(request);
  if (!isRecord(body)) {
    return json(
      {
        delivered: false,
        code: "validation",
        message: `Your message was not sent. Please check the form and try again, or email ${site.email} directly.`,
      },
      400,
    );
  }

  if (honeypotTripped(body)) {
    return json({ delivered: false, code: "validation", message: notSent }, 400);
  }

  const validation = validateContact({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email : "",
    organization: typeof body.organization === "string" ? body.organization : "",
    subject: typeof body.subject === "string" ? body.subject : "",
    message: typeof body.message === "string" ? body.message : "",
  });

  if (!validation.ok) {
    return json(
      {
        delivered: false,
        code: "validation",
        message: `Your message was not sent. Please check the form and try again, or email ${site.email} directly.`,
        errors: validation.errors,
      },
      400,
    );
  }

  const emailKey = validation.value.email.toLowerCase();
  if (!withinRateLimit(`contact-email:${emailKey}`, 5, 10 * 60 * 1000)) {
    return json(
      {
        delivered: false,
        code: "rate_limited",
        message: `Your message was not sent. Please wait a few minutes and try again, or email ${site.email} directly.`,
      },
      429,
    );
  }

  const submittedAt = new Date().toISOString();
  const delivery = await sendContactEmail({ contact: validation.value, submittedAt });
  if (!delivery.ok) {
    return json(
      {
        delivered: false,
        code: "delivery_unavailable",
        reason: delivery.reason,
        ...(delivery.errorName ? { error: delivery.errorName } : {}),
        message: notSent,
      },
      503,
    );
  }

  return json(
    { delivered: true, message: CONTACT_SENT_MESSAGE, messageId: delivery.messageId },
    200,
  );
}
