import Link from "next/link";
import { Wordmark } from "@/components/layout/wordmark";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="site-main-footer">
      <div className="shell">
        <div className="site-footer-grid">
          <div>
            <Wordmark />
            <p>{site.description}</p>
          </div>
          <nav aria-label="Footer navigation">
            <Link href="/services" prefetch={false}>Services</Link>
            <Link href="/industries" prefetch={false}>Industries</Link>
            <Link href="/capabilities" prefetch={false}>Capabilities</Link>
            <Link href="/about" prefetch={false}>About</Link>
            <Link href="/insights" prefetch={false}>Knowledge centre</Link>
            <Link href="/#faq" prefetch={false}>FAQs</Link>
          </nav>
          <div className="site-footer-location">
            <p className="site-kicker">Toolroom location</p>
            <address>{site.neighbourhood}</address>
            <Link href="/contact" prefetch={false}>Contact the toolroom <span aria-hidden="true">→</span></Link>
            <Link href="/request-quote" prefetch={false}>Quotation enquiries <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className="site-footer-base">
          <p>© {site.name}</p>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
