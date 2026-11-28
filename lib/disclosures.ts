import { site } from "@/lib/site";

/** Bump this when the SMS consent language changes. Stored with each accepted record. */
export const SMS_DISCLOSURE_VERSION = "2026-11-28.2";

export const smsProgram = {
  name: "SafeBridge Transit",
  brand: "SafeBridge Transit",
  operator: site.name,
  supportEmail: site.email,
  purpose:
    "Account and service text messages from SafeBridge Transit about a SafeBridge Transit account and the SafeBridge Transit platform.",
  messageTypes: [
    "Account notices, including account access and account updates",
    "Service notices about the SafeBridge Transit platform",
  ],
  voluntary: "SMS consent is voluntary and is not a condition of purchasing services.",
  frequency: "Message frequency varies.",
  rates: "Message and data rates may apply.",
  stop: "Reply STOP to unsubscribe.",
  help: "Reply HELP for assistance.",
  noShare:
    "Mobile information and SMS opt-in consent will not be shared with third parties or affiliates for marketing or promotional purposes.",
  assistance: `Contact ${site.email} for assistance.`,
  examples: [
    "SafeBridge Transit: Your account has a new service notice. Reply STOP to unsubscribe, HELP for help.",
    "SafeBridge Transit: An account update is available in SafeBridge Transit. Reply STOP to unsubscribe, HELP for help.",
  ],
} as const;

export const smsConsentLabel = `I agree to receive account and service text messages from ${smsProgram.brand} at the mobile number I entered. These messages are about my SafeBridge Transit account and the SafeBridge Transit platform. ${smsProgram.voluntary} ${smsProgram.frequency} ${smsProgram.rates} I can reply STOP to unsubscribe and HELP for assistance. ${smsProgram.noShare}`;

export function smsSubscribedMessage(phoneLast4: string): string {
  return `You are subscribed to ${smsProgram.brand} account and service text messages at the number ending in ${phoneLast4}. Reply STOP to unsubscribe.`;
}

export const smsNotSubscribed = `You are not subscribed. We could not save your preference. Email ${site.email} for help.`;
