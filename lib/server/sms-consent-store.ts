import "server-only";

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { buildConsentItem } from "../sms-consent";

export type ConsentWrite = { ok: true } | { ok: false; reason: "unconfigured" | "rejected" };

const TABLE_NAME = /^[A-Za-z0-9_.-]{3,255}$/;
const REGION = /^[a-z]{2}-[a-z]+-\d$/;
/** The table created for this site is in the same region as the working SES identity. */
const CONSENT_TABLE_REGION = "us-east-2";
const EXPECTED_TABLE_NAME = "safebridge-sms-consent";

const PUBLIC_CONFIG_KEYS = [
  "NEXT_PUBLIC_SMS_CONSENT_TABLE_NAME",
  "NEXT_PUBLIC_AWS_ACCESS_KEY_ID",
  "NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY",
  "NEXT_PUBLIC_AWS_SESSION_TOKEN",
  "NEXT_PUBLIC_SMS_CONSENT_WEBHOOK_URL",
  "NEXT_PUBLIC_SMS_CONSENT_WEBHOOK_SECRET",
] as const;

export type ConsentStorageDescription = {
  gate: "public_config" | "table_name" | "ready";
  table: "missing" | "invalid" | "expected" | "other";
  region: typeof CONSENT_TABLE_REGION;
  regionEnv: "missing" | "invalid" | "present";
  publicKeys: string[];
};

function envValue(name: string): string {
  return (process.env[name] ?? "").trim().replace(/^['"]|['"]$/g, "");
}

function tableState(): ConsentStorageDescription["table"] {
  const name = envValue("SMS_CONSENT_TABLE_NAME");
  if (!name) return "missing";
  if (!TABLE_NAME.test(name)) return "invalid";
  return name === EXPECTED_TABLE_NAME ? "expected" : "other";
}

function regionEnv(): ConsentStorageDescription["regionEnv"] {
  const value = envValue("AWS_REGION") || envValue("AWS_DEFAULT_REGION");
  if (!value) return "missing";
  return REGION.test(value) ? "present" : "invalid";
}

function configuredTableName(): string | null {
  const name = envValue("SMS_CONSENT_TABLE_NAME");
  return TABLE_NAME.test(name) ? name : null;
}

/**
 * Why a write can or cannot be attempted. Values are categories, never the
 * phone number, the raw environment value, or a credential.
 */
export function describeConsentStorage(): ConsentStorageDescription {
  const publicKeys = PUBLIC_CONFIG_KEYS.filter((key) => Boolean(envValue(key)));
  const table = tableState();
  const description = {
    table,
    region: CONSENT_TABLE_REGION,
    regionEnv: regionEnv(),
    publicKeys,
  } as const;
  if (publicKeys.length > 0) return { ...description, gate: "public_config" };
  if (table === "missing" || table === "invalid") return { ...description, gate: "table_name" };
  return { ...description, gate: "ready" };
}

let documentClient: DynamoDBDocumentClient | undefined;

function client(): DynamoDBDocumentClient {
  if (!documentClient) {
    documentClient = DynamoDBDocumentClient.from(
      new DynamoDBClient({ region: CONSENT_TABLE_REGION }),
      { marshallOptions: { removeUndefinedValues: true } },
    );
  }
  return documentClient;
}

function logFailure(config: ConsentStorageDescription, aws: string): void {
  console.error(
    [
      "SMS consent was not stored",
      `gate=${config.gate}`,
      `table=${config.table}`,
      `region=${config.region}`,
      `regionEnv=${config.regionEnv}`,
      `publicKeys=${config.publicKeys.join(",") || "none"}`,
      `aws=${aws}`,
    ].join(" "),
  );
}

function awsFailure(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  if (name === "CredentialsProviderError") return "credentials";
  if (name === "AccessDeniedException" || name === "AccessDenied") return "access_denied";
  if (name === "ResourceNotFoundException") return "table_missing";
  if (name === "ConditionalCheckFailedException") return "duplicate";
  if (/^[A-Za-z]{1,80}$/.test(name)) return name;
  return "rejected";
}

/**
 * Append one opt-in record. Success means DynamoDB accepted the PutItem.
 * Credentials come from the default AWS chain (the Amplify compute role in production).
 * The client always uses us-east-2 so a missing Amplify AWS_REGION cannot skip the write.
 */
export async function storeSmsConsent(input: {
  phoneE164: string;
  consentedAt: string;
  source: string;
  disclosureVersion: string;
}): Promise<ConsentWrite> {
  const config = describeConsentStorage();
  if (config.gate !== "ready") {
    logFailure(config, "not_called");
    return { ok: false, reason: "unconfigured" };
  }

  try {
    await client().send(
      new PutCommand({
        TableName: configuredTableName() ?? "",
        Item: buildConsentItem(input),
        ConditionExpression: "attribute_not_exists(pk) AND attribute_not_exists(sk)",
      }),
    );
    return { ok: true };
  } catch (error) {
    logFailure({ ...config, gate: "ready" }, awsFailure(error));
    return { ok: false, reason: "rejected" };
  }
}
