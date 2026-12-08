import { SiteNavigation } from "@/components/layout/site-navigation";
import { Wordmark } from "@/components/layout/wordmark";
import "./site-navigation.css";

export function SiteHeader() {
  return (
    <header className="site-main-header">
      <div className="shell site-main-header-inner">
        <Wordmark />
        <SiteNavigation />
      </div>
    </header>
  );
}
