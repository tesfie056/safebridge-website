import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { Notice } from "@/components/Notice";
import { SmsConsentForm } from "@/components/SmsConsentForm";
import { TextLink } from "@/components/TextLink";
import { smsProgram } from "@/lib/disclosures";
import { site } from "@/lib/site";

const description =
  "Choose SafeBridge Transit account and service text messages. Consent is voluntary and is not a condition of purchasing services.";

export const metadata: Metadata = {
  title: "SMS Notification Preferences",
  description,
  alternates: { canonical: "/sms-consent" },
  openGraph: {
    title: "SMS Notification Preferences | SafeBridge Transit LLC",
    description,
    url: "/sms-consent",
  },
};

const facts = [
  ["Program name", smsProgram.name],
  ["Brand", smsProgram.brand],
  ["Operator", smsProgram.operator],
  ["Support", site.email],
];

export default function SmsConsentPage() {
  return (
    <article>
      <section className="border-b border-line bg-white">
        <Container className="py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">Text messages</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl tracking-tight text-navy md:text-5xl">
            SMS Notification Preferences
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink">
            Choose whether to receive account and service text messages from {smsProgram.brand}.
            These messages are about a SafeBridge Transit account and the SafeBridge Transit
            platform. This is not a marketing list.
          </p>
        </Container>
      </section>

      <section className="border-b border-line" aria-labelledby="program-heading">
        <Container className="grid gap-10 py-16 md:grid-cols-12 md:py-20">
          <div className="md:col-span-4">
            <h2 id="program-heading" className="font-serif text-3xl text-navy">
              The program
            </h2>
          </div>
          <div className="md:col-span-8">
            <dl className="divide-y divide-line border-y border-line">
              {facts.map(([label, value]) => (
                <div key={label} className="grid gap-1 py-4 sm:grid-cols-3">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-sm font-semibold text-navy sm:col-span-2">{value}</dd>
                </div>
              ))}
            </dl>
            <h3 className="mt-8 font-serif text-2xl text-navy">Messages covered by this preference</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-ink">
              {smsProgram.messageTypes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <ul className="mt-6 space-y-2 text-base leading-7 text-ink">
              <li>{smsProgram.voluntary}</li>
              <li>{smsProgram.notRequired}</li>
              <li>{smsProgram.frequency}</li>
              <li>{smsProgram.rates}</li>
              <li>{smsProgram.stop}</li>
              <li>{smsProgram.help}</li>
              <li>{smsProgram.noShare}</li>
              <li>{smsProgram.originatorOptIn}</li>
              <li>{smsProgram.carrierLiability}</li>
              <li>{smsProgram.assistance}</li>
            </ul>
          </div>
        </Container>
      </section>

      <section className="border-b border-line bg-white" aria-labelledby="examples-heading">
        <Container className="grid gap-8 py-16 md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 id="examples-heading" className="font-serif text-3xl text-navy">
              Message examples
            </h2>
          </div>
          <div className="md:col-span-8">
            <p className="text-base leading-7 text-ink">
              Examples of the account and service messages covered by this preference.
            </p>
            <ul className="mt-6 space-y-4">
              {smsProgram.examples.map((example) => (
                <li key={example} className="border border-line bg-paper px-4 py-3 text-sm leading-6 text-navy">
                  {example}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <section id="consent-form" className="scroll-mt-24">
        <Container className="grid gap-10 py-16 md:grid-cols-12 md:py-20">
          <div className="md:col-span-4">
            <Notice title="This choice is optional">
              Leave the box unchecked, or choose Continue without SMS. {smsProgram.notRequired} You
              do not need a mobile number unless you check the box and subscribe.
            </Notice>
            <p className="mt-6 text-sm leading-6 text-ink">
              <TextLink href="/privacy">Privacy Policy</TextLink>
              <span className="text-muted"> · </span>
              <TextLink href="/terms">Terms and Conditions</TextLink>
            </p>
          </div>
          <div className="md:col-span-8">
            <SmsConsentForm />
            <p className="mt-8 text-sm leading-6 text-ink">
              <TextLink href="/sms-evidence">SMS verification evidence</TextLink>
            </p>
          </div>
        </Container>
      </section>
    </article>
  );
}
