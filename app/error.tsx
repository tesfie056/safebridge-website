"use client";

import { site } from "@/lib/site";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 md:py-28">
      <h1 className="font-serif text-4xl text-navy">This page could not be displayed.</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-ink">
        You can try again, or email {site.email}.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex min-h-11 items-center justify-center bg-navy px-5 text-sm font-semibold text-white"
        >
          Try again
        </button>
        <a
          href={`mailto:${site.email}`}
          className="inline-flex min-h-11 items-center justify-center border border-navy px-5 text-sm font-semibold text-navy"
        >
          Email {site.email}
        </a>
      </div>
    </div>
  );
}
