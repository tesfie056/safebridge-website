import type { ReactNode } from "react";

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="font-serif text-2xl tracking-tight text-navy">
        {title}
      </h2>
      <div className="space-y-3 text-base leading-7 text-ink">{children}</div>
    </section>
  );
}
