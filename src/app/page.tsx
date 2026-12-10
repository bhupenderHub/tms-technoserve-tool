import { JsonLd } from "@/features/seo/json-ld";
import { businessGraph } from "@/features/seo/structured-data";
import { getSearchSettings } from "@/lib/search-settings";
import { pageMetadata } from "@/lib/metadata";
import {
  AnatomySection,
  ApplianceSection,
  BlueprintSection,
  CredibilityBand,
  HomeHero,
  IndustriesSection,
  ServicesSection,
} from "@/components/home/intro-sections";
import {
  CapabilitiesSection,
  FounderSection,
  MaterialsSection,
  ProcessSection,
  RepairSection,
} from "@/components/home/toolroom-sections";
import { FaqSection, QuotationSection } from "@/components/home/enquiry-sections";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { HomeMotion } from "@/components/home/home-motion";
import "./home.css";
import "./home-motion.css";

export const metadata = pageMetadata("/", { title: "Mould Manufacturing & Die Repair in Delhi", description: "Custom plastic injection mould manufacturing and existing mould and die repair in Nangloi, Delhi, with a focus on mixer grinder and juicer components." });

export default function HomePage() {
  const { origin, indexable } = getSearchSettings();
  return (
    <div className="tms-home" id="top">
      <a className="home-skip" href="#main-content">Skip to content</a>
      {indexable && origin && <JsonLd data={businessGraph(origin)} />}
      <HomeMotion />
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <HomeHero />
        <CredibilityBand />
        <ServicesSection />
        <BlueprintSection />
        <AnatomySection />
        <ApplianceSection />
        <IndustriesSection />
        <CapabilitiesSection />
        <FounderSection />
        <MaterialsSection />
        <RepairSection />
        <ProcessSection />
        <FaqSection />
        <QuotationSection />
      </main>
      <SiteFooter />
    </div>
  );
}
