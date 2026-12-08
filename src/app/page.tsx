import { images } from "@/content/site-copy";
import { site } from "@/content/site";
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
import { homeMotionStyle } from "@/lib/home-motion";
import "./home.css";
import "./home-motion.css";

export const metadata = pageMetadata("/", { title: "Mould Manufacturing & Die Repair in Delhi", description: site.description, image: images.mould });

export default function HomePage() {
  return (
    <div className="tms-home" id="top" style={homeMotionStyle}>
      <a className="home-skip" href="#main-content">Skip to content</a>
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
