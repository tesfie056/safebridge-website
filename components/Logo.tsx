export function Mark({
  className = "h-7 w-7",
  tone = "dark",
}: {
  className?: string;
  tone?: "dark" | "light";
}) {
  const tile = tone === "light" ? "#16365c" : "#0c2340";
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect
        width="32"
        height="32"
        rx="4"
        fill={tile}
        stroke={tone === "light" ? "#d5e0ea" : "none"}
        strokeWidth={tone === "light" ? 1 : 0}
      />
      <path d="M6 22.5h20" stroke="#f4f7f5" strokeWidth="1.5" />
      <path
        d="M8 22.5c.9-6 3.6-9 8-9s7.1 3 8 9"
        fill="none"
        stroke="#8fceb0"
        strokeWidth="1.6"
      />
      <path d="M16 13.5v9" stroke="#f4f7f5" strokeWidth="1.4" />
    </svg>
  );
}

export function Logo({ tone = "dark" }: { tone?: "dark" | "light" }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark tone={tone} />
      <span
        className={`font-serif text-[1.15rem] leading-none tracking-tight ${
          tone === "light" ? "text-white" : "text-navy"
        }`}
      >
        SafeBridge Transit
      </span>
    </span>
  );
}
