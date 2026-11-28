import Link from "next/link";
import { Suspense } from "react";
import { Container } from "@/components/Container";
import { Logo } from "@/components/Logo";
import { SiteHeader } from "@/components/PrimaryNav";
import { primaryNav } from "@/lib/site";

function HeaderFallback() {
  return (
    <Container>
      <div className="flex h-[4.25rem] items-center justify-between gap-6">
        <Link href="/" aria-label="SafeBridge Transit LLC, home" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block px-3 py-2 text-sm text-navy">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Container>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
    </header>
  );
}
