import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { Container } from "@/components/Container";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${site.name} in Philadelphia at ${site.email}.`,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact | SafeBridge Transit LLC",
    description: `Contact ${site.name} in Philadelphia at ${site.email}.`,
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <article>
      <section className="border-b border-line bg-white">
        <Container className="py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">Contact</p>
          <h1 className="mt-3 font-serif text-4xl tracking-tight text-navy md:text-5xl">
            Contact {site.name}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink">
            Email is the reliable way to reach us. The form sends a message only when a delivery
            service is connected. If it is not, the page will say the message was not sent.
          </p>
        </Container>
      </section>
      <section>
        <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
          <address className="space-y-3 text-base not-italic leading-7 text-ink md:col-span-4">
            <h2 className="font-serif text-2xl text-navy">Office</h2>
            <p>{site.name}</p>
            <p>Philadelphia, Pennsylvania</p>
            <p>United States</p>
            <p>
              <a className="break-words text-pine-deep underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
            <p>
              <Link href="/sms-consent" className="text-pine-deep underline">
                SMS Notification Preferences
              </Link>
            </p>
            <p className="text-sm leading-6 text-muted">
              Text messages are optional and are separate from this inquiry.
            </p>
          </address>
          <div className="md:col-span-8">
            <h2 className="font-serif text-2xl text-navy">Message</h2>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </Container>
      </section>
    </article>
  );
}
