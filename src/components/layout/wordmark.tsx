import Link from "next/link";
import { site } from "@/content/site";

export function Wordmark() {
  return (
    <Link className="wordmark" href="/" prefetch={false} aria-label={site.name}>
      <span className="wordmark-symbol" aria-hidden="true">TMS</span>
      <span>Technoserve<br />Tool</span>
    </Link>
  );
}
