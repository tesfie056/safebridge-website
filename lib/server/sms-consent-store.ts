import "server-only";

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

export type ConsentWrite = { ok: true } | { ok: false; reason: "unconfigured" | "rejected" };

const TABLE_NAME = /^[A-Za-z0-9_.-]{3,255}$/;
const REGION = /^[a-z]{2}-[a-z]+-\d$/;

const PUBLIC_CONFIG_KEYS = [
  "NEXT_PUBLIC_SMS_CONSENT_TABLE_NAME",
  "NEXT_PUBLIC_AWS_ACCESS_KEY_ID",
  "NEXT_PUBLIC_AWS_SECRET_ACCESS_KEY",
  "NEXT_PUBLIC_AWS_SESSION_TOKEN",
  "NEXT_PUBLIC_SMS_CONSENT_WEBHOOK_URL",
  "NEXT_PUBLIC_SMS_CONSENT_WEBHOOK_SECRET",
] as const;

function publicConfigLeak(): boolean {
  return PUBLIC_CONFIG_KEYS.some((key) => Boolean(process.env[key]));
}

function tableName(): string | null {
  const name = process.env.SMS_CONSENT_TABLE_NAME?.trim();
  if (!name || !TABLE_NAME.test(name)) return null;
  return name;
}

function region(): string | null {
  const value = (process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "").trim();
  if (!REGION.test(value)) return null;
  return value;
}

let documentClient: DynamoDBDocumentClient | undefined;

function client(awsRegion: string): DynamoDBDocumentClient {
  if (!documentClient) {
    documentClient = DynamoDBDocumentClient.from(new DynamoDBClient({ region: awsRegion }), {
      marshallOptions: { removeUndefinedValues: true },
    });
  }
  return documentClient;
}

/**
 * Append one opt-in record. Success means DynamoDB accepted the PutItem.
 * Credentials come from the default AWS chain (the Amplify compute role in production).
 */
export async function storeSmsConsent(input: {
  phoneE164: string;
  consentedAt: string;
  source: string;
  disclosureVersion: string;
}): Promise<ConsentWrite> {
  if (publicConfigLeak()) return { ok: false, reason: "unconfigured" };

  const table = tableName();
  const awsRegion = region();
  if (!table || !awsRegion) return { ok: false, reason: "unconfigured" };

  try {
    await client(awsRegion).send(
      new PutCommand({
        TableName: table,
        Item: {
          pk: `PHONE#${input.phoneE164}`,
          sk: `CONSENT#${input.consentedAt}`,
          phoneE164: input.phoneE164,
          consentStatus: "opted_in",
          consentedAt: input.consentedAt,
          source: input.source,
          disclosureVersion: input.disclosureVersion,
        },
        ConditionExpression: "attribute_not_exists(pk) AND attribute_not_exists(sk)",
      }),
    );
    return { ok: true };
  } catch (error) {
    const name = error instanceof Error ? error.name : "Error";
    console.error("SMS consent was not stored", name);
    return { ok: false, reason: "rejected" };
  }
}
