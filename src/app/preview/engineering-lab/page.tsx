import type { Metadata } from "next";
import Link from "next/link";
import { Wordmark } from "@/components/layout/wordmark";
import { EngineeringEntry } from "@/features/engineering-experience/engineering-entry";
import { LabFallback } from "@/features/engineering-experience/lab-fallback";

export const metadata: Metadata = {
  title: "Engineering Lab",
  description: "Inspect a conceptual plastic injection mould from assembled steel to blueprint and exploded views.",
  robots: { index: false, follow: false },
};

export default function EngineeringLab() {
  return (
    <div className="engineering-lab">
      <a className="engineering-lab-skip" href="#engineering-lab-content">Skip to engineering lab</a>
      <header className="engineering-lab-header">
        <div className="shell">
          <Wordmark />
          <Link href="/">Back to homepage <span aria-hidden="true">→</span></Link>
        </div>
      </header>
      <main id="engineering-lab-content" className="shell" tabIndex={-1}>
        <div className="engineering-lab-intro">
          <div>
            <p className="engineering-kicker">TMS Technoserve Tool · Engineering lab</p>
            <h1>Inside the <em>mould.</em></h1>
          </div>
          <p>Inspect a conceptual injection mould in steel, blueprint and exploded views. Follow the tooling from the clamping plates to the moulded appliance housing.</p>
        </div>
        <EngineeringEntry><LabFallback /></EngineeringEntry>
      </main>
    </div>
  );
}
