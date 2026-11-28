"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { Container } from "@/components/Container";
import { Logo } from "@/components/Logo";
import { primaryNav } from "@/lib/site";

function linkClass(active: boolean) {
  return active
    ? "block border-b border-pine px-3 py-2 text-sm font-semibold text-navy"
    : "block px-3 py-2 text-sm text-navy hover:text-pine-deep";
}

export function SiteHeader() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuId = useId();
  const open = openPath === pathname;

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenPath(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <Container>
      <div className="flex h-[4.25rem] items-center justify-between gap-6">
        <Link href="/" aria-label="SafeBridge Transit LLC, home" className="shrink-0">
          <Logo />
        </Link>
        <nav className="hidden md:block" aria-label="Primary">
          <ul className="flex items-center gap-1">
            {primaryNav.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={linkClass(active)}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <button
          type="button"
          className="inline-flex min-h-11 items-center border border-navy px-3 text-sm font-semibold text-navy md:hidden"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpenPath(open ? null : pathname)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open ? (
        <nav id={menuId} aria-label="Primary" className="border-t border-line pb-2 md:hidden">
          <ul>
            {primaryNav.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`${linkClass(active)} py-3`}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </Container>
  );
}
