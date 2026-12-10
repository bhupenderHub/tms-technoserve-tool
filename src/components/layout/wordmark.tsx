import Image from "next/image";
import Link from "next/link";
import { businessAssets } from "@/content/business-assets";
import { site } from "@/content/site";

export function Wordmark() {
  const { logo } = businessAssets;
  return (
    <Link className="wordmark" href="/" prefetch={false} aria-label={site.name}>
      {logo?.publication === "approved"
        ? <Image className="wordmark-logo" src={logo.image} alt="" sizes="144px" />
        : <><span className="wordmark-symbol" aria-hidden="true">TMS</span><span>Technoserve<br />Tool</span></>}
    </Link>
  );
}
