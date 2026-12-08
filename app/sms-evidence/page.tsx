import type { Metadata } from "next";
import Image from "next/image";
import { Container } from "@/components/Container";
import { TextLink } from "@/components/TextLink";
import { SMS_DISCLOSURE_VERSION, continuedWithoutSmsMessage } from "@/lib/disclosures";
import { site } from "@/lib/site";

const description =
  "Screenshots of the optional SafeBridge Transit SMS consent workflow. No customer phone number is shown.";

export const metadata: Metadata = {
  title: "SMS verification evidence",
  description,
  alternates: { canonical: "/sms-evidence" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "SMS verification evidence | SafeBridge Transit LLC",
    description,
    url: "/sms-evidence",
  },
};

const shots = [
  {
    src: "/sms-evidence/optional-consent.png",
    width: 1296,
    height: 712,
    alt: "Unchecked optional SMS consent checkbox, with the mobile number marked optional, Privacy Policy and Terms links, and a Continue without SMS button.",
    caption:
      "The checkbox starts unchecked. The mobile number and the checkbox are optional. Privacy Policy and Terms and Conditions are linked beside the checkbox and are separate from SMS consent.",
  },
  {
    src: "/sms-evidence/continue-without-sms.png",
    width: 1296,
    height: 806,
    alt: "The same form after Continue without SMS, still unchecked, with a confirmation that no consent record was created.",
    caption: continuedWithoutSmsMessage,
  },
  {
    src: "/sms-evidence/subscription-confirmed.png",
    width: 1296,
    height: 726,
    alt: "Green subscription confirmation after the preference is saved. The mobile field is empty, the checkbox is unchecked, and the last four digits of the number are covered.",
    caption:
      "The green confirmation is shown only after the consent record is saved. The mobile number is cleared from the form. The last four digits in the confirmation are covered.",
  },
  {
    src: "/sms-evidence/contact-form.png",
    width: 742,
    height: 789,
    alt: "Contact form with name, email, organization, subject, and message. It does not ask for a mobile number or SMS consent.",
    caption:
      "The contact form does not ask for a mobile number and does not require SMS consent.",
  },
  {
    src: "/sms-evidence/sms-privacy.png",
    width: 1120,
    height: 844,
    alt: "SMS Privacy section of the Privacy Policy, including DynamoDB storage, opt-out rights, and the restriction on sharing opt-in data.",
    caption: "SMS Privacy section on the public Privacy Policy.",
  },
  {
    src: "/sms-evidence/sms-terms.png",
    width: 1120,
    height: 632,
    alt: "SMS Terms and Conditions, including program name, frequency, rates, voluntary participation, STOP, HELP, support email, and carrier liability.",
    caption: "SMS Terms and Conditions section on the public Terms and Conditions page.",
  },
] as const;

export default function SmsEvidencePage() {
  return (
    <article className="bg-white">
      <Container className="max-w-3xl py-16 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">Text messages</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight text-navy md:text-5xl">
          SMS verification evidence
        </h1>
        <p className="mt-6 text-base leading-7 text-ink">
          These are screenshots of the implemented {site.shortName} website. They show the optional
          consent workflow, the confirmation shown after a preference is saved, the separate contact
          form, and the SMS sections of the Privacy Policy and Terms and Conditions. No customer
          phone number is shown.
        </p>
        <p className="mt-4 text-base leading-7 text-ink">
          Continue without SMS does not submit the form and does not create a consent record. A
          consent record is created only when the checkbox is checked, a valid United States mobile
          number is entered, and Amazon DynamoDB accepts the record. The green confirmation is
          displayed after that record is accepted. The disclosure version is{" "}
          {SMS_DISCLOSURE_VERSION}.
        </p>
        <p className="mt-4 text-sm leading-6 text-ink">
          <TextLink href="/sms-consent">SMS Notification Preferences</TextLink>
          <span className="text-muted"> · </span>
          <TextLink href="/privacy">Privacy Policy</TextLink>
          <span className="text-muted"> · </span>
          <TextLink href="/terms">Terms and Conditions</TextLink>
          <span className="text-muted"> · </span>
          <TextLink href="/contact">Contact</TextLink>
        </p>
        <div className="mt-12 space-y-12">
          {shots.map((shot) => (
            <figure key={shot.src}>
              <Image
                src={shot.src}
                alt={shot.alt}
                width={shot.width}
                height={shot.height}
                className="h-auto w-full border border-line"
              />
              <figcaption className="mt-3 text-sm leading-6 text-ink">{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </article>
  );
}
