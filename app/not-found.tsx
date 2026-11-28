import Link from "next/link";
import { Container } from "@/components/Container";

export default function NotFound() {
  return (
    <Container className="py-20 md:py-28">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-pine">404</p>
      <h1 className="mt-3 font-serif text-4xl text-navy">This page is not on the site.</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-ink">
        The address may be mistyped. You can return home, contact the company, or open SMS
        Notification Preferences.
      </p>
      <ul className="mt-6 space-y-2 text-base">
        <li>
          <Link href="/" className="text-pine-deep underline">
            Home
          </Link>
        </li>
        <li>
          <Link href="/contact" className="text-pine-deep underline">
            Contact
          </Link>
        </li>
        <li>
          <Link href="/sms-consent" className="text-pine-deep underline">
            SMS Notification Preferences
          </Link>
        </li>
      </ul>
    </Container>
  );
}
