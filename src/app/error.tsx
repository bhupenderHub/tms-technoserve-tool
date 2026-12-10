"use client";

import Link from "next/link";

export default function RouteError({ reset }: { reset: () => void }) {
  return (
    <section className="shell route-error" aria-labelledby="route-error-title">
      <h1 id="route-error-title">This page couldn’t load.</h1>
      <p role="alert">Try the page again or return to the homepage.</p>
      <div className="route-error-actions">
        <button type="button" onClick={reset}>Try again</button>
        <Link href="/">Return to the homepage</Link>
      </div>
    </section>
  );
}
