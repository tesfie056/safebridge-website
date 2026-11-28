import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { Notice } from "@/components/Notice";
import { smsProgram } from "@/lib/disclosures";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Student transportation management software and non-emergency medical transportation management software from SafeBridge Transit LLC.",
  alternates: { canonical: "/services" },
  openGraph: {
    title: "Services | SafeBridge Transit LLC",
    description:
      "Student transportation management software and non-emergency medical transportation management software from SafeBridge Transit LLC.",
    url: "/services",
  },
};

const programs = [
  {
    id: "student-transportation",
    index: "01",
    title: "Student transportation management",
    audience:
      "For schools and transportation offices that move students between home, school, and related stops.",
    items: [
      "Keep rider, stop, and route records for authorized staff.",
      "Keep a schedule of student trips.",
      "Record the status of a scheduled trip.",
      "Prepare operational notices, including text messages, for people who have opted in on their own.",
    ],
  },
  {
    id: "nemt",
    index: "02",
    title: "Non-emergency medical transportation management",
    audience:
      "For organizations that arrange non-emergency medical trips. The software does not provide medical care, and it does not decide whether a trip is medically appropriate.",
    items: [
      "Keep trip requests and appointment details for authorized staff.",
      "Keep a schedule of non-emergency medical trips.",
      "Record the status of a scheduled trip.",
      "Prepare operational notices, including text messages, for people who have opted in on their own.",
    ],
  },
];

export default function ServicesPage() {
  return (
    <article>
      <section className="border-b border-line bg-white">
        <Container className="py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">Services</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl tracking-tight text-navy md:text-5xl">
            Transportation management software
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink">
            {site.name} provides software for student transportation management and for
            non-emergency medical transportation management.
          </p>
        </Container>
      </section>
      <section className="border-b border-line">
        <Container className="py-10">
          <Notice title="How to read this page">
            The lists below describe what the software is for. A capability is available to a
            customer only when that customer’s agreement includes it. This website does not dispatch
            vehicles, and it does not mean a feature is switched on.
          </Notice>
        </Container>
      </section>
      {programs.map((program) => (
        <section
          key={program.id}
          id={program.id}
          aria-labelledby={`${program.id}-title`}
          className="scroll-mt-24 border-b border-line"
        >
          <Container className="grid gap-8 py-16 md:grid-cols-12 md:py-20">
            <div className="md:col-span-4">
              <p className="text-xs font-semibold tracking-[0.16em] text-pine">{program.index}</p>
              <h2 id={`${program.id}-title`} className="mt-3 font-serif text-3xl text-navy">
                {program.title}
              </h2>
            </div>
            <div className="md:col-span-8">
              <p className="text-base leading-7 text-ink">{program.audience}</p>
              <ul className="mt-6 list-disc space-y-3 pl-5 text-base leading-7 text-ink">
                {program.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      ))}
      <section className="border-b border-line" aria-labelledby="notices-title">
        <Container className="grid gap-8 py-16 md:grid-cols-12 md:py-20">
          <div className="md:col-span-4">
            <h2 id="notices-title" className="font-serif text-3xl text-navy">
              Text messages
            </h2>
          </div>
          <div className="space-y-4 text-base leading-7 text-ink md:col-span-8">
            <p>
              When messaging is enabled, {smsProgram.brand} is intended to send account and service
              notices about a SafeBridge Transit account and the SafeBridge Transit platform.
            </p>
            <p>
              {smsProgram.voluntary} {smsProgram.frequency} {smsProgram.rates} {smsProgram.stop}{" "}
              {smsProgram.help} {smsProgram.noShare} {smsProgram.assistance}
            </p>
            <p>This website does not send those messages.</p>
            <p>
              <Link href="/sms-consent" className="text-pine-deep underline">
                SMS Notification Preferences
              </Link>
            </p>
          </div>
        </Container>
      </section>
      <section>
        <Container className="py-16 md:py-20">
          <h2 className="font-serif text-3xl text-navy">Questions</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-ink">
            For a question about the company or the software, email{" "}
            <a className="text-pine-deep underline" href={`mailto:${site.email}`}>
              {site.email}
            </a>{" "}
            or use the <Link href="/contact" className="text-pine-deep underline">contact page</Link>.
          </p>
        </Container>
      </section>
    </article>
  );
}
