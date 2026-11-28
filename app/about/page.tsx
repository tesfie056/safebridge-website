import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/Container";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "SafeBridge Transit LLC is a Philadelphia company that builds software for student transportation and non-emergency medical transportation.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About | SafeBridge Transit LLC",
    description:
      "SafeBridge Transit LLC is a Philadelphia company that builds software for student transportation and non-emergency medical transportation.",
    url: "/about",
  },
};

export default function AboutPage() {
  return (
    <article>
      <section className="border-b border-line bg-white">
        <Container className="py-16 md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">About</p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl tracking-tight text-navy md:text-5xl">
            About {site.name}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-ink">
            We are a Philadelphia company. We build software for student transportation management
            and for non-emergency medical transportation management.
          </p>
        </Container>
      </section>
      <section className="border-b border-line">
        <Container className="grid gap-12 py-16 md:grid-cols-12 md:py-20">
          <div className="space-y-5 text-base leading-7 text-ink md:col-span-7">
            <h2 className="font-serif text-3xl text-navy">The work</h2>
            <p>
              Transportation offices spend their day on assignments, schedules, and the status of
              trips that have already been planned. SafeBridge Transit software is for that work.
              Authorized staff keep records, follow a scheduled trip, and prepare operational
              notices for people who have agreed to receive them.
            </p>
            <p>
              Student transportation and non-emergency medical transportation are different
              programs. The software treats them as separate bodies of work, with their own
              schedules and their own notices.
            </p>
            <p>
              <Link href="/services" className="text-pine-deep underline">
                Read the services
              </Link>
            </p>
          </div>
          <div className="md:col-span-5">
            <h2 className="font-serif text-3xl text-navy">What this site does not claim</h2>
            <p className="mt-5 text-base leading-7 text-ink">
              This website does not publish customer counts, performance statistics, partnerships,
              certifications, or regulatory approvals. A description of a software capability is not
              a statement that the capability is active in a particular deployment.
            </p>
          </div>
        </Container>
      </section>
      <section>
        <Container className="grid gap-10 py-16 md:grid-cols-2 md:py-20">
          <div>
            <h2 className="font-serif text-3xl text-navy">This website and the software</h2>
            <p className="mt-5 text-base leading-7 text-ink">
              Pages on {site.url.replace("https://", "")} describe the company. A customer’s use of
              the software is governed by the agreement between {site.name} and that customer. This
              website is not that agreement, and it is not the operating system for a transportation
              program.
            </p>
          </div>
          <div>
            <h2 className="font-serif text-3xl text-navy">Where to reach us</h2>
            <address className="mt-5 space-y-2 text-base not-italic leading-7 text-ink">
              <p>{site.name}</p>
              <p>Philadelphia, Pennsylvania</p>
              <p>United States</p>
              <p>
                <a className="text-pine-deep underline" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </p>
            </address>
            <p className="mt-5">
              <Link href="/contact" className="text-pine-deep underline">
                Contact page
              </Link>
            </p>
          </div>
        </Container>
      </section>
    </article>
  );
}
