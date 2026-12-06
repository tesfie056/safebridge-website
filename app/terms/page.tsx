import type { Metadata } from "next";
import { Container } from "@/components/Container";
import { LegalSection } from "@/components/Legal";
import { TextLink } from "@/components/TextLink";
import { smsProgram, smsTermsStatements } from "@/lib/disclosures";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: `Terms and Conditions for the ${site.name} public website. SMS consent is separate from these terms.`,
  alternates: { canonical: "/terms" },
  openGraph: {
    title: "Terms and Conditions | SafeBridge Transit LLC",
    description: `Terms and Conditions for the ${site.name} public website. SMS consent is separate from these terms.`,
    url: "/terms",
  },
};

export default function TermsPage() {
  return (
    <article className="bg-white">
      <Container className="max-w-3xl py-16 md:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">Terms</p>
        <h1 className="mt-3 font-serif text-4xl tracking-tight text-navy md:text-5xl">
          Terms and Conditions
        </h1>
        <p className="mt-4 text-sm text-muted">Last updated {site.updated}</p>
        <div className="mt-10 space-y-10">
          <LegalSection id="agreement" title="These terms">
            <p>
              These terms apply to your use of the public website at {site.url}, operated by{" "}
              {site.name} of Philadelphia, Pennsylvania. By using the website, you agree to these
              terms. If you do not agree, do not use the site.
            </p>
            <p>
              These terms do not sign you up for text messages. A text-message preference is saved
              only on the <TextLink href="/sms-consent">SMS Notification Preferences</TextLink> page,
              only if you check the optional box, and only if that preference is actually stored.
              Using this website, sending a contact message, or reading these terms is not agreement
              to receive text messages.
            </p>
            <p>
              These terms are the terms of the public website. They are not a customer software
              agreement. The <TextLink href="/privacy">Privacy Policy</TextLink> describes how this
              website handles information.
            </p>
          </LegalSection>
          <LegalSection id="company" title="The company">
            <p>
              {site.name} provides transportation management software for student transportation and
              non-emergency medical transportation. This website describes that work. It does not
              sell a ride, dispatch a driver, employ a driver, or provide medical care.
            </p>
          </LegalSection>
          <LegalSection id="descriptions" title="Descriptions of the software">
            <p>
              Pages that describe software explain what the software is for. A description is not a
              statement that every capability is active for every customer. It is not a promise of a
              service level, a certification, or a regulatory approval. Customer use of the software
              is controlled by a separate agreement.
            </p>
          </LegalSection>
          <LegalSection id="use" title="Acceptable use">
            <p>
              Do not misuse the site, attempt to disrupt it, submit another person’s information
              without authority, or use the forms to send unlawful content.
            </p>
          </LegalSection>
          <LegalSection id="ip" title="Intellectual property">
            <p>
              The site content, the SafeBridge Transit name, and the mark on this website belong to{" "}
              {site.name} or its licensors. You may link to the public pages. You may not copy the
              site to offer a competing product.
            </p>
          </LegalSection>
          <LegalSection id="sms-terms" title="SMS Terms and Conditions">
            <p>
              These SMS terms describe the optional {smsProgram.name} text-message program operated
              by {smsProgram.operator}. Agreement to the website terms above is not agreement to
              receive text messages. This website does not send the text messages.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              {smsTermsStatements.map((statement) => (
                <li key={statement}>{statement}</li>
              ))}
            </ul>
            <p>
              The messages a person may agree to receive are account updates and platform service
              notifications. {smsProgram.noShare} {smsProgram.originatorOptIn}
            </p>
            <p>
              <TextLink href="/privacy">Privacy Policy</TextLink>
            </p>
          </LegalSection>
          <LegalSection id="warranty" title="No warranty for the website">
            <p>
              The website is provided as available. We do not warrant that the site will be
              uninterrupted or free of errors. Performance of the software, if it is addressed at
              all, is covered by a customer agreement, not by these website terms.
            </p>
          </LegalSection>
          <LegalSection id="liability" title="Limitation of liability">
            <p>
              To the extent the law allows, {site.name} is not liable for indirect or consequential
              damages that arise only from use of this informational website. Some jurisdictions do
              not allow certain limitations. Those limits apply only as far as the law permits.
            </p>
          </LegalSection>
          <LegalSection id="law" title="Governing law">
            <p>
              The company is located in Philadelphia, Pennsylvania. These website terms are governed
              by the laws of the Commonwealth of Pennsylvania and applicable federal law of the
              United States, without regard to conflict-of-law principles.
            </p>
          </LegalSection>
          <LegalSection id="changes" title="Changes">
            <p>
              If these terms change, we will post the new version on this page and update the date
              above. A change to these terms does not create a text-message preference and does not
              replace a preference already saved.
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
