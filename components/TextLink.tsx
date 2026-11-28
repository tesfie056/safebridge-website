import Link from "next/link";
import type { ReactNode } from "react";

const className =
  "text-pine-deep underline decoration-pine/30 underline-offset-[3px] hover:decoration-pine-deep";

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  if (href.startsWith("/")) {
    return (
      <Link className={className} href={href}>
        {children}
      </Link>
    );
  }

  return (
    <a className={className} href={href}>
      {children}
    </a>
  );
}
