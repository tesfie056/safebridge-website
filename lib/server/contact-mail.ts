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
const CONFIGURATION_SET_NAME = /^[A-Za-z0-9_-]{1,64}$/;
const MESSAGE_ID = /^[A-Za-z0-9_.@-]{8,200}$/;

const PUBLIC_CONFIG_KEYS = [
  "NEXT_PUBLIC_AWS_ACCESS_KEY_ID",
  "NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY",
  "NEXT_PUBLIC_AWS_SESSION_TOKEN",
  "NEXT_PUBLIC_CONTACT_WEBHOOK_URL",
  "NEXT_PUBLIC_CONTACT_WEBHOOK_SECRET",
] as const;

function envValue(name: string): string {
  return (process.env[name] ?? "").trim();
}

function publicConfigLeak(): boolean {
  return PUBLIC_CONFIG_KEYS.some((key) => Boolean(envValue(key)));
}

/** The verified identity lives in us-east-2. An Amplify build region must not move the send. */
function region(): string | null {
  const override = envValue("SES_REGION");
  if (override) return override === EXISTING_SES_REGION ? EXISTING_SES_REGION : null;
  return EXISTING_SES_REGION;
}

/** Optional. The website can send through the verified identity without a configuration set. */
function configurationSet(): string | undefined {
  const value = envValue("SES_CONFIGURATION_SET");
  if (!value) return undefined;
  return CONFIGURATION_SET_NAME.test(value) ? value : undefined;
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
  if (!awsRegion) return { ok: false, reason: "unconfigured" };
  if (site.email !== EXISTING_FROM_ADDRESS) return { ok: false, reason: "unconfigured" };

  const configuration = configurationSet();
  try {
    const result = await sendOnce(awsRegion, input, configuration);
    return accepted(result);
  } catch (error) {
    if (configuration && configurationSetRejected(error)) {
      try {
        const result = await sendOnce(awsRegion, input, undefined);
        return accepted(result);
      } catch (retryError) {
        logRejection(retryError);
        return { ok: false, reason: "rejected" };
      }
    }
    logRejection(error);
    return { ok: false, reason: "rejected" };
  }
}

function accepted(result: { MessageId?: string }): MailResult {
  const messageId = result.MessageId?.trim() ?? "";
  if (!MESSAGE_ID.test(messageId)) return { ok: false, reason: "rejected" };
  return { ok: true, messageId };
}

async function sendOnce(
  awsRegion: string,
  input: { contact: ValidContact; submittedAt: string },
  configuration: string | undefined,
) {
  return ses(awsRegion).send(
    new SendEmailCommand({
      FromEmailAddress: `${site.shortName} <${EXISTING_FROM_ADDRESS}>`,
      Destination: { ToAddresses: [EXISTING_FROM_ADDRESS] },
      ReplyToAddresses: [input.contact.email],
      ...(configuration ? { ConfigurationSetName: configuration } : {}),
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
}

function configurationSetRejected(error: unknown): boolean {
  const name = error instanceof Error ? error.name : "";
  if (name === "NotFoundException" || name === "ConfigurationSetDoesNotExistException") return true;
  const message = error instanceof Error ? error.message : "";
  return /configuration set/i.test(message);
}

function logRejection(error: unknown): void {
  const name = error instanceof Error ? error.name : "Error";
  console.error("Contact email was not accepted", name);
}
