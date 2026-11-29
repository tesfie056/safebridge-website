import "server-only";

import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import type { ValidContact } from "@/lib/contact";
import { denialLogLine, describeSesDenial } from "@/lib/server/ses-denial";
import { site } from "@/lib/site";

export type MailFailure =
  | "unconfigured"
  | "credentials"
  | "access_denied"
  | "identity"
  | "throttled"
  | "rejected";

export type MailResult =
  | { ok: true; messageId: string }
  | { ok: false; reason: MailFailure; errorName?: string };

/** The SES region where SafeBridge already sends mail. */
const EXISTING_SES_REGION = "us-east-2";
/** The sender identity already used for SafeBridge driver verification. */
const EXISTING_FROM_ADDRESS = "info@safebridgetransit.com";
const EXISTING_CONFIGURATION_SET = "my-first-configuration-set";
const CONFIGURATION_SET_NAME = /^[A-Za-z0-9_-]{1,64}$/;
const MESSAGE_ID = /^[A-Za-z0-9_.@-]{8,200}$/;
const ERROR_NAME = /^[A-Za-z]{1,80}$/;

const PUBLIC_CONFIG_KEYS = [
  "NEXT_PUBLIC_AWS_ACCESS_KEY_ID",
  "NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY",
  "NEXT_PUBLIC_AWS_SESSION_TOKEN",
] as const;

function envValue(name: string): string {
  return (process.env[name] ?? "").trim();
}

function publicConfigLeak(): boolean {
  return PUBLIC_CONFIG_KEYS.some((key) => Boolean(envValue(key)));
}

/** The verified identity lives in us-east-2. An Amplify build region must not move the send. */
function region(): string {
  return EXISTING_SES_REGION;
}

/** The same configuration set the transportation app uses for driver mail. */
function configurationSet(): string | undefined {
  const value = envValue("SES_CONFIGURATION_SET");
  if (!value) return EXISTING_CONFIGURATION_SET;
  return CONFIGURATION_SET_NAME.test(value) ? value : undefined;
}

function ses(awsRegion: string): SESv2Client {
  return new SESv2Client({ region: awsRegion });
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
  if (publicConfigLeak()) return { ok: false, reason: "unconfigured", errorName: "PublicConfig" };
  if (site.email !== EXISTING_FROM_ADDRESS) return { ok: false, reason: "unconfigured", errorName: "Sender" };

  const awsRegion = region();
  const configuration = configurationSet();
  const displayFrom = `${site.shortName} <${EXISTING_FROM_ADDRESS}>`;
  try {
    const result = await sendOnce(awsRegion, input, displayFrom, configuration);
    return accepted(result);
  } catch (error) {
    logDenial(1, error, configuration, true);
    if (!canRetry(error)) return failure(error);
    try {
      const result = await sendOnce(awsRegion, input, EXISTING_FROM_ADDRESS, undefined);
      return accepted(result);
    } catch (retryError) {
      logDenial(2, retryError, undefined, false);
      return failure(retryError);
    }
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
  from: string,
  configuration: string | undefined,
) {
  return ses(awsRegion).send(
    new SendEmailCommand({
      FromEmailAddress: from,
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

function canRetry(error: unknown): boolean {
  return isCredentialsFailure(error) || isAccessDenied(error) || configurationSetRejected(error);
}

function configurationSetRejected(error: unknown): boolean {
  const name = errorName(error);
  if (name === "NotFoundException" || name === "ConfigurationSetDoesNotExistException") return true;
  return /configuration[- ]set/i.test(errorMessage(error));
}

function isCredentialsFailure(error: unknown): boolean {
  return errorName(error) === "CredentialsProviderError" || /could not load credentials/i.test(errorMessage(error));
}

function isAccessDenied(error: unknown): boolean {
  const name = errorName(error);
  return name === "AccessDeniedException" || name === "AccessDenied" || /not authorized/i.test(errorMessage(error));
}

function logDenial(
  attempt: number,
  error: unknown,
  configuration: string | undefined,
  displayName: boolean,
): void {
  console.error(
    denialLogLine(attempt, describeSesDenial(error), {
      configurationSet: configuration ?? null,
      displayName,
    }),
  );
}

function failure(error: unknown): MailResult {
  const name = errorName(error);
  const safeName = ERROR_NAME.test(name) ? name : undefined;
  return { ok: false, reason: classify(error), ...(safeName ? { errorName: safeName } : {}) };
}

function classify(error: unknown): MailFailure {
  if (isCredentialsFailure(error)) return "credentials";
  if (isAccessDenied(error)) return "access_denied";
  const name = errorName(error);
  if (
    name === "MessageRejected" ||
    name === "MailFromDomainNotVerifiedException" ||
    name === "AccountSuspendedException" ||
    /not verified/i.test(errorMessage(error))
  ) {
    return "identity";
  }
  if (
    name === "TooManyRequestsException" ||
    name === "ThrottlingException" ||
    name === "LimitExceededException" ||
    name === "Throttling"
  ) {
    return "throttled";
  }
  return "rejected";
}

function errorName(error: unknown): string {
  return error instanceof Error ? error.name : "";
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "";
}
