import type { ReactNode } from "react";

export function Notice({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="border-l-2 border-pine bg-moss px-5 py-4 text-sm leading-6 text-navy">
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </aside>
  );
}
