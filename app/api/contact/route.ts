import { contactNotSentMessage, CONTACT_SENT_MESSAGE, validateContact } from "@/lib/contact";
import { deliver } from "@/lib/server/deliver";
import {
  clientIp,
  honeypotTripped,
  isRecord,
  json,
  readJson,
  sameOrigin,
  withinRateLimit,
} from "@/lib/server/request";

export async function POST(request: Request) {
  if (!sameOrigin(request)) {
    return json(
      { delivered: false, code: "origin", message: "Your message was not sent. Nothing was saved." },
      403,
    );
  }

  if (!withinRateLimit(`contact:${clientIp(request)}`)) {
    return json(
      {
        delivered: false,
        code: "rate_limited",
        message: `${contactNotSentMessage()} Too many attempts were made from this network.`,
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
        message: "Your message was not sent. The submission could not be read.",
      },
      400,
    );
  }

  if (honeypotTripped(body)) {
    return json(
      { delivered: false, code: "validation", message: "Your message was not sent. Nothing was saved." },
      400,
    );
  }

  const validation = validateContact({
    name: typeof body.name === "string" ? body.name : "",
    email: typeof body.email === "string" ? body.email : "",
    organization: typeof body.organization === "string" ? body.organization : "",
    message: typeof body.message === "string" ? body.message : "",
  });

  if (!validation.ok) {
    return json(
      {
        delivered: false,
        code: "validation",
        message: "Your message was not sent. Check the form and try again, or email us directly.",
        errors: validation.errors,
      },
      400,
    );
  }

  const submittedAt = new Date().toISOString();
  const delivery = await deliver("CONTACT_WEBHOOK_URL", "CONTACT_WEBHOOK_SECRET", {
    kind: "contact",
    ...validation.value,
    submittedAt,
  });

  if (!delivery.ok) {
    const message =
      delivery.reason === "rejected"
        ? `${contactNotSentMessage()} The delivery service did not accept the message.`
        : `${contactNotSentMessage()} The contact form is not connected to a delivery service.`;
    return json({ delivered: false, code: "delivery_unavailable", message }, 503);
  }

  return json({ delivered: true, message: CONTACT_SENT_MESSAGE }, 200);
}
