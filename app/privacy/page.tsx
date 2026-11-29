import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { LegalSection } from "@/components/Legal";
import { TextLink } from "@/components/TextLink";
import { SMS_DISCLOSURE_VERSION, smsProgram } from "@/lib/disclosures";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for the ${site.name} public website, including contact inquiries and SMS consent.`,
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy Policy | SafeBridge Transit LLC",
    description: `Privacy Policy for the ${site.name} public website, including contact inquiries and SMS consent.`,
    url: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <article className="bg-white">
      <Container className="max-w-3xl py-16 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">Privacy</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight text-navy md:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-sm text-muted">Last updated {site.updated}</p>
        <div className="mt-10 space-y-10">
          <LegalSection id="who" title="Who we are">
            <p>
              {site.name} operates this website at {site.url}. The company is located in{" "}
              {site.location}. Email <TextLink href={`mailto:${site.email}`}>{site.email}</TextLink>.
            </p>
          </LegalSection>
          <LegalSection id="scope" title="What this policy covers">
            <p>
              This policy describes information collected through the public website. It covers the
              contact form and the SMS Notification Preferences page.
            </p>
            <p>
              It does not describe every record a customer may place inside SafeBridge Transit
              software, including student, rider, staff, or trip records. Those records are handled
              under the agreement between {site.name} and that customer. They are not collected by
              the forms on this public website.
            </p>
          </LegalSection>
          <LegalSection id="collect" title="Information this website collects">
            <p>
              Contact form. If you submit the contact form and Amazon SES accepts the message, we
              receive your name, email address, subject, organization if you provided one, message,
              and the time you sent it. The message is emailed to {site.email}. Amazon Web Services
              processes that message only to deliver the email. The reply address is the email
              address you entered. If the message is not accepted, it is not sent, the page says so,
              and the form keeps what you entered.
            </p>
            <p>
              Text-message preference. On the{" "}
              <TextLink href="/sms-consent">SMS Notification Preferences</TextLink> page, if you
              check the optional box, submit a valid United States mobile number, and the record is
              stored, we keep the normalized mobile number, the consent status, the date and time,
              disclosure version {SMS_DISCLOSURE_VERSION}, and the page the preference came from.
              Accepted records are stored in Amazon DynamoDB in an Amazon Web Services account
              controlled by {site.name}. If you leave the box unchecked, the number is not submitted
              and nothing is stored. If the record is not stored, you are not subscribed, and the
              page says so. An unsuccessful submission is not treated as consent.
            </p>
            <p>
              Technical data. The company that hosts this website may keep standard server logs,
              such as IP address, browser type, and the time of a request, in order to operate and
              secure the site. This website does not use advertising cookies and does not use a
              third-party analytics product. This application does not set its own optional cookies.
            </p>
          </LegalSection>
          <LegalSection id="use" title="How we use information">
            <p>We use contact details to reply to a message you send us.</p>
            <p>
              We use a stored text-message preference to document permission for the agreed account
              and service messages and to honor a later opt-out. We do not use mobile information or
              SMS opt-in consent for marketing.
            </p>
            <p>We use technical logs to operate and protect the website.</p>
            <p>We do not sell personal information.</p>
          </LegalSection>
          <LegalSection id="sms" title="Text messages">
            <p>
              The program name is {smsProgram.name}. The messages a person agrees to receive are:{" "}
              {smsProgram.purpose}
            </p>
            <p>
              {smsProgram.voluntary} {smsProgram.frequency} {smsProgram.rates} {smsProgram.stop}{" "}
              {smsProgram.help} {smsProgram.noShare} {smsProgram.assistance}
            </p>
            <p>
              This website does not send the text messages. A stored preference is permission for the
              program. It is not itself a text message. The choice is made on the{" "}
              <TextLink href="/sms-consent">SMS Notification Preferences</TextLink> page and is
              separate from the <TextLink href="/terms">Terms and Conditions</TextLink>.
            </p>
          </LegalSection>
          <LegalSection id="sharing" title="Sharing">
            <p>
              {smsProgram.noShare} We do not share that information with third parties or affiliates
              for their own marketing or promotional use.
            </p>
            <p>
              Mobile numbers from an accepted text-message preference are stored in Amazon DynamoDB
              for {site.name}. Amazon Web Services processes that record only to provide the
              database. This website does not send text messages and does not pass mobile numbers to
              a messaging provider. If text messaging is later enabled, a messaging provider would
              receive a mobile number only to deliver the account and service messages the person
              agreed to, or to process a STOP or HELP reply. The provider would use the number for
              that delivery, not for its own marketing or promotional messages.
            </p>
            <p>
              The company that hosts this website may process information solely to host the site.
              Amazon SES processes an accepted contact message solely to deliver it to {site.email}.
              We may also disclose information if the law requires it.
            </p>
          </LegalSection>
          <LegalSection id="retention" title="How long we keep information">
            <p>
              Contact messages are kept only as long as needed to respond and to maintain a record
              of the correspondence. SMS consent and opt-out records are kept only as long as needed
              to document permission and to prevent messages after a person opts out.
            </p>
            <p>
              {site.name} has not published a fixed number of months beyond that purpose. You may
              email {site.email} with a question about a record this website holds.
            </p>
          </LegalSection>
          <LegalSection id="security" title="Security">
            <p>
              This website is served over HTTPS when it is deployed on the public domain. Accepted
              text-message preferences are stored in Amazon DynamoDB, and the website is allowed
              only to add a record to that table. Contact messages are sent through Amazon SES, and
              the website is allowed only to send that email. No method of storage or transmission
              is perfectly secure.
            </p>
          </LegalSection>
          <LegalSection id="children" title="Children">
            <p>
              This website is a business site. It is not directed at children, and its forms ask for
              a business inquiry or for a text-message preference from the person who enters a mobile
              number. We
              do not knowingly collect personal information from children through this website.
              Student information that a school holds inside the software is outside these forms and
              is governed by the school’s agreement.
            </p>
          </LegalSection>
          <LegalSection id="choices" title="Your choices">
            <p>
              Email <TextLink href={`mailto:${site.email}`}>{site.email}</TextLink> to ask about a
              contact message or a consent record held from this website. If text messaging is later
              active for your number, you can reply STOP to unsubscribe or HELP for assistance.
            </p>
          </LegalSection>
          <LegalSection id="changes" title="Changes">
            <p>
              If this policy changes, we will post the new version on this page and update the date
              above. The SMS disclosure version is {SMS_DISCLOSURE_VERSION}. A later change to the
              consent language uses a new version, and a new consent record stores that version.
            </p>
          </LegalSection>
          <LegalSection id="contact" title="Contact">
            <p>
              {site.name}
              <br />
              Philadelphia, Pennsylvania, United States
              <br />
              <TextLink href={`mailto:${site.email}`}>{site.email}</TextLink>
            </p>
          </LegalSection>
        </div>
      </Container>
    </article>
  );
}
