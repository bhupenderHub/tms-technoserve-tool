import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import "./site-pages.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-interior" id="top">
      <a className="site-skip" href="#main-content">Skip to content</a>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <SiteFooter />
    </div>
  );
}
