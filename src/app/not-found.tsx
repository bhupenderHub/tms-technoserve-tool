import Link from "next/link";
import { site } from "@/content/site";

export default function NotFound() {
  return (
    <main className="shell" style={{ paddingBlock: "clamp(3rem,10vw,8rem)", color: "var(--color-workshop)" }}>
      <p>{site.name}</p>
      <h1 style={{ font: "700 clamp(2.8rem,8vw,6rem)/1 var(--font-display)", marginBlock: "1rem" }}>Page not found.</h1>
      <Link href="/" style={{ color: "var(--color-copper-light)", textDecoration: "underline" }}>Return to the homepage</Link>
    </main>
  );
}
