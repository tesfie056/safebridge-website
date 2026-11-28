import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { site } from "@/lib/site";
import { smsProgram } from "@/lib/disclosures";

const title = `${site.name} | Transportation software`;

export const metadata: Metadata = {
  title: { absolute: title },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { title, description: site.description, url: "/" },
};

const capabilities = [
  {
    index: "01",
    title: "Records for routes and trips",
    text: "Authorized staff keep the assignments, stops, and schedules a student or medical transportation program depends on.",
  },
  {
    index: "02",
    title: "Trip status",
    text: "The software is for recording the status of a scheduled trip and showing it to people who are allowed to see it.",
  },
  {
    index: "03",
    title: "Separate notice consent",
    text: "Account and service text messages are optional. A person chooses them on the SMS Notification Preferences page. Consent is not a condition of purchasing services.",
  },
  {
    index: "04",
    title: "Two distinct programs",
    text: "Student transportation and non-emergency medical transportation stay separate, each with its own schedules and notices.",
  },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    email: site.email,
    description: site.description,
    address: {
      "@type": "PostalAddress",
      addressLocality: site.locality,
      addressRegion: site.regionCode,
      addressCountry: site.countryCode,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="border-b border-line bg-white">
        <Container className="py-16 md:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">{site.name}</p>
          <h1 className="mt-4 max-w-3xl font-serif text-4xl tracking-tight text-navy text-balance sm:text-5xl md:text-6xl">
            Software for student and medical transportation.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink">
            {site.name} builds transportation management software for two kinds of work: moving
            students, and arranging non-emergency medical trips. The company is in Philadelphia,
            Pennsylvania.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/services"
              className="inline-flex min-h-11 items-center justify-center bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-soft"
            >
              Review services
            </Link>
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center justify-center border border-navy px-5 text-sm font-semibold text-navy hover:bg-paper"
            >
              Contact the company
            </Link>
          </div>
        </Container>
      </section>

      <section aria-label="Company facts" className="border-b border-line">
        <Container className="grid gap-6 py-8 sm:grid-cols-3">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Location</h2>
            <p className="mt-2 text-sm leading-6 text-navy">Philadelphia, Pennsylvania, United States</p>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Work</h2>
            <p className="mt-2 text-sm leading-6 text-navy">
              Student transportation and non-emergency medical transportation software
            </p>
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Text messages</h2>
            <p className="mt-2 text-sm leading-6 text-navy">
              Optional, and separate from any purchase.{" "}
              <Link href="/sms-consent" className="text-pine-deep underline">
                SMS Notification Preferences
              </Link>
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-line" aria-labelledby="company-heading">
        <Container className="grid gap-10 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-4">
            <h2 id="company-heading" className="font-serif text-3xl tracking-tight text-navy">
              The company
            </h2>
          </div>
          <div className="space-y-5 text-base leading-7 text-ink md:col-span-8">
            <p>
              SafeBridge Transit LLC provides software that organizations use to organize
              transportation programs. The work is administrative: assignments, schedules, trip
              status, and notices to people who have agreed to receive them.
            </p>
            <p>
              This website introduces the company and explains how text-message consent works. It
              does not dispatch vehicles, employ drivers, provide medical care, or open a live
              operating console.
            </p>
            <p>
              <Link href="/about" className="text-pine-deep underline">
                About the company
              </Link>
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-line bg-white" aria-labelledby="capabilities-heading">
        <Container className="py-16 md:py-24">
          <h2 id="capabilities-heading" className="font-serif text-3xl tracking-tight text-navy">
            Platform capabilities
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink">
            These are the functions the software is for. A listing here is not a statement that a
            feature is switched on for every customer. Availability is set by each customer’s
            agreement.
          </p>
          <ul className="mt-10 grid border-t border-line md:grid-cols-2">
            {capabilities.map((item) => (
              <li
                key={item.index}
                className="border-b border-line py-8 md:odd:pr-10 md:even:border-l md:even:pl-10"
              >
                <p className="text-xs font-semibold tracking-[0.16em] text-pine">{item.index}</p>
                <h3 className="mt-3 font-serif text-2xl text-navy">{item.title}</h3>
                <p className="mt-3 text-base leading-7 text-ink">{item.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="border-b border-line" aria-labelledby="programs-heading">
        <Container className="py-16 md:py-24">
          <h2 id="programs-heading" className="font-serif text-3xl tracking-tight text-navy">
            Two programs
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-2">
            <article className="border-t border-navy pt-6">
              <h3 className="font-serif text-2xl text-navy">Student transportation</h3>
              <p className="mt-3 text-base leading-7 text-ink">
                Software for keeping student routes, stops, and scheduled trips in order for
                authorized staff, and for preparing notices only where a person has opted in.
              </p>
              <p className="mt-4">
                <Link href="/services#student-transportation" className="text-pine-deep underline">
                  Student transportation software
                </Link>
              </p>
            </article>
            <article className="border-t border-navy pt-6">
              <h3 className="font-serif text-2xl text-navy">Non-emergency medical transportation</h3>
              <p className="mt-3 text-base leading-7 text-ink">
                Software for organizing non-emergency medical trip requests and schedules. It does
                not provide medical care and does not decide whether a trip is medically appropriate.
              </p>
              <p className="mt-4">
                <Link href="/services#nemt" className="text-pine-deep underline">
                  NEMT software
                </Link>
              </p>
            </article>
          </div>
        </Container>
      </section>

      <section className="border-b border-line bg-white" aria-labelledby="stay-connected-heading">
        <Container className="grid gap-6 py-12 md:grid-cols-12 md:items-center md:py-16">
          <div className="md:col-span-8">
            <h2 id="stay-connected-heading" className="font-serif text-3xl tracking-tight text-navy">
              Stay connected with SafeBridge Transit
            </h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-ink">
              Account and service text messages are optional. They are not a condition of purchasing
              services, and they are separate from a contact message.
            </p>
          </div>
          <div className="md:col-span-4">
            <Link href="/sms-consent" className="text-pine-deep underline">
              SMS Notification Preferences
            </Link>
          </div>
        </Container>
      </section>

      <section className="bg-navy text-white" aria-labelledby="reach-heading">
        <Container className="grid gap-8 py-16 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <h2 id="reach-heading" className="font-serif text-3xl tracking-tight md:text-4xl">
              Contact
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-mist">
              Email is the direct way to reach {site.name}. The contact form sends a message only
              when delivery is connected. If it is not, the page says so.
            </p>
            <p className="mt-6">
              <a className="break-words text-lg text-white underline" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
            <p className="mt-2 text-sm text-mist">Philadelphia, Pennsylvania, United States</p>
          </div>
          <div className="md:col-span-5">
            <p className="text-sm leading-6 text-mist">
              {smsProgram.voluntary} {smsProgram.frequency} {smsProgram.rates} {smsProgram.stop}{" "}
              {smsProgram.help} {smsProgram.noShare}
            </p>
            <p className="mt-4 flex flex-col items-start gap-3 text-sm">
              <Link href="/contact" className="text-white underline">
                Go to the contact page
              </Link>
              <Link href="/sms-consent" className="text-white underline">
                SMS Notification Preferences
              </Link>
            </p>
          </div>
        </Container>
      </section>
    </>
  );
}
