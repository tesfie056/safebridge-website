import "server-only";

import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import type { ValidContact } from "@/lib/contact";
import { site } from "@/lib/site";

export type MailResult =
  | { ok: true; messageId: string }
  | { ok: false; reason: "unconfigured" | "rejected" };

/** The SES region where SafeBridge already sends mail. */
const EXISTING_SES_REGION = "us-east-2";
/** The sender identity already used for SafeBridge driver verification. */
const EXISTING_FROM_ADDRESS = "info@safebridgetransit.com";
const EXISTING_CONFIGURATION_SET = "my-first-configuration-set";
const CONFIGURATION_SET_NAME = /^[A-Za-z0-9_-]{1,64}$/;
const MESSAGE_ID = /^[A-Za-z0-9_.@-]{8,200}$/;

const PUBLIC_CONFIG_KEYS = [
  "NEXT_PUBLIC_AWS_ACCESS_KEY_ID",
  "NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY",
  "NEXT_PUBLIC_AWS_SESSION_TOKEN",
  "NEXT_PUBLIC_CONTACT_WEBHOOK_URL",
  "NEXT_PUBLIC_CONTACT_WEBHOOK_SECRET",
] as const;

function publicConfigLeak(): boolean {
  return PUBLIC_CONFIG_KEYS.some((key) => Boolean(process.env[key]));
}

function region(): string | null {
  const value = (process.env.SES_REGION || process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "").trim();
  return value === EXISTING_SES_REGION ? EXISTING_SES_REGION : null;
}

function configurationSet(): string | null {
  const value = process.env.SES_CONFIGURATION_SET?.trim() || EXISTING_CONFIGURATION_SET;
  return CONFIGURATION_SET_NAME.test(value) ? value : null;
}

let client: SESv2Client | undefined;

function ses(awsRegion: string): SESv2Client {
  if (!client) client = new SESv2Client({ region: awsRegion });
  return client;
}

function messageBody(contact: ValidContact, submittedAt: string): string {
  const lines = [
    `Name: ${contact.name}`,
    `Email: ${contact.email}`,
    contact.organization ? `Organization: ${contact.organization}` : null,
    `Subject: ${contact.subject}`,
    `Submitted: ${submittedAt}`,
    "",
    contact.message,
  ];
  return lines.filter((line): line is string => line !== null).join("\n");
}

/**
 * Send one inquiry through Amazon SES.
 * Success means SES returned a message id. Credentials come from the default
 * AWS chain, which is the Amplify compute role in production.
 */
export async function sendContactEmail(input: {
  contact: ValidContact;
  submittedAt: string;
}): Promise<MailResult> {
  if (publicConfigLeak()) return { ok: false, reason: "unconfigured" };

  const awsRegion = region();
  const configuration = configurationSet();
  if (!awsRegion || !configuration) return { ok: false, reason: "unconfigured" };
  if (site.email !== EXISTING_FROM_ADDRESS) return { ok: false, reason: "unconfigured" };

  try {
    const result = await ses(awsRegion).send(
      new SendEmailCommand({
        FromEmailAddress: `${site.shortName} <${EXISTING_FROM_ADDRESS}>`,
        Destination: { ToAddresses: [EXISTING_FROM_ADDRESS] },
        ReplyToAddresses: [input.contact.email],
        ConfigurationSetName: configuration,
        Content: {
          Simple: {
            Subject: {
              Data: `SafeBridge Transit website: ${input.contact.subject}`,
              Charset: "UTF-8",
            },
            Body: {
              Text: {
                Data: messageBody(input.contact, input.submittedAt),
                Charset: "UTF-8",
              },
            },
          },
        },
      }),
    );
    const messageId = result.MessageId?.trim() ?? "";
    if (!MESSAGE_ID.test(messageId)) return { ok: false, reason: "rejected" };
    return { ok: true, messageId };
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    console.error("Contact email was not accepted", name);
    return { ok: false, reason: "rejected" };
  }
}
