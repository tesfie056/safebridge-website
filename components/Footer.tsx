import Link from "next/link";
import { Container } from "@/components/Container";
import { Logo } from "@/components/Logo";
import { smsProgram } from "@/lib/disclosures";
import { footerNav, policyNav, site, supportNav } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-auto bg-navy text-white">
      <Container className="grid gap-12 py-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link href="/" aria-label="SafeBridge Transit LLC, home" className="inline-flex">
            <Logo tone="light" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-mist">
            {site.name} builds transportation management software for student transportation and
            non-emergency medical transportation. Based in {site.location}.
          </p>
        </div>
        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
          <nav aria-label="Pages">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-mist">Pages</h2>
            <ul className="mt-4 space-y-2">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Support">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-mist">Support</h2>
            <ul className="mt-4 space-y-2">
              {supportNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Policies">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-mist">
              Policies
            </h2>
            <ul className="mt-4 space-y-2">
              {policyNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-mist">Office</h2>
            <address className="mt-4 space-y-2 text-sm not-italic leading-6">
              <p>{site.name}</p>
              <p>Philadelphia, Pennsylvania</p>
              <p>United States</p>
              <p>
                <a className="break-words text-white underline" href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </p>
            </address>
          </div>
        </div>
      </Container>
      <Container className="border-t border-white/15 py-6">
        <p className="max-w-4xl text-sm leading-6 text-mist">
          Text messages from {smsProgram.brand} are optional. {smsProgram.voluntary}{" "}
          {smsProgram.frequency} {smsProgram.rates} {smsProgram.stop} {smsProgram.help}{" "}
          {smsProgram.noShare} {smsProgram.assistance}
        </p>
        <p className="mt-4 text-xs text-mist">© 2026 {site.name}</p>
      </Container>
    </footer>
  );
}
