import { site } from "./site";

/** Bump this when the SMS consent language changes. Stored with each accepted record. */
export const SMS_DISCLOSURE_VERSION = "2026-12-05.1";

export const smsProgram = {
  name: "SafeBridge Transit",
  brand: "SafeBridge Transit",
  operator: site.name,
  supportEmail: site.email,
  purpose:
    "Transactional account updates and platform service notifications from SafeBridge Transit about a SafeBridge Transit account and the SafeBridge Transit platform.",
  messageTypes: [
    "Account updates, including account access and account changes",
    "Platform service notifications about the SafeBridge Transit platform",
  ],
  voluntary: "SMS participation is voluntary.",
  notRequired:
    "Consent is not required to purchase or use services. Consent is not required to submit an inquiry, register an account, or use the platform.",
  frequency: "Message frequency varies.",
  rates: "Message and data rates may apply.",
  stop: "Reply STOP to unsubscribe.",
  help: "Reply HELP for assistance.",
  noShare:
    "Mobile information will not be shared with third parties or affiliates for marketing or promotional purposes.",
  originatorOptIn:
    "Text messaging originator opt-in data and consent will not be shared with third parties, except processors necessary to operate the messaging service, subject to applicable requirements.",
  carrierLiability: "Carriers are not liable for delayed or undelivered messages.",
  assistance: `Customer support: ${site.email}.`,
  examples: [
    "SafeBridge Transit: Your account has a new service notice. Reply STOP to unsubscribe, HELP for help.",
    "SafeBridge Transit: An account update is available in SafeBridge Transit. Reply STOP to unsubscribe, HELP for help.",
  ],
} as const;

/** Sentences the SMS Terms and Conditions section renders, in order. */
export const smsTermsStatements = [
  "Program name: SafeBridge Transit.",
  "Transactional account and platform service notifications.",
  smsProgram.frequency,
  smsProgram.rates,
  smsProgram.voluntary,
  smsProgram.notRequired,
  smsProgram.stop,
  smsProgram.help,
  smsProgram.assistance,
  smsProgram.carrierLiability,
] as const;

export const smsConsentLabel = `I agree to receive account updates and platform service notifications by text message from ${smsProgram.brand}. ${smsProgram.brand} is the sender. ${smsProgram.frequency} ${smsProgram.rates} ${smsProgram.stop} ${smsProgram.help} ${smsProgram.voluntary} ${smsProgram.notRequired} This checkbox is optional. Checking it is not acceptance of the Terms and Conditions or the Privacy Policy.`;

export const continuedWithoutSmsMessage =
  "You continued without SMS. No mobile number was submitted and no consent record was created. You can submit an inquiry, register an account, purchase services, and use the platform without text messages.";

export function smsSubscribedMessage(phoneLast4: string): string {
  return `You are subscribed to ${smsProgram.brand} account updates and platform service notifications at the number ending in ${phoneLast4}. Reply STOP to unsubscribe.`;
}

export const smsNotSubscribed = `You are not subscribed. We could not save your preference. Email ${site.email} for help.`;
