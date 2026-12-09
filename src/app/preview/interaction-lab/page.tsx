import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlueprintSequence } from "@/components/home/blueprint-sequence";
import { ManufacturingStory } from "@/components/home/manufacturing-story";
import { ToolingPhoto } from "@/components/home/tooling-photo";
import { SiteHeader } from "@/components/layout/site-header";
import { servicePhotos } from "@/content/home-visuals";
import "../../home-motion.css";
import "./interaction-lab.css";

export const metadata: Metadata = {
  title: "Interaction Lab",
  robots: { index: false, follow: false },
};

export default function InteractionLab() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <div className="interaction-lab">
      <SiteHeader />
      <main className="shell interaction-lab-main">
        <header className="interaction-lab-heading">
          <h1>Interaction lab</h1>
          <p>Test the site’s controls with a pointer, keyboard or reduced motion preference.</p>
        </header>
        <section className="interaction-lab-samples" aria-label="Interaction samples">
          <article className="interaction-demo">
            <h2>Buttons and link feedback</h2>
            <div className="interaction-lab-actions">
              <a href="#lab-drawing" className="site-action">Inspect the blueprint <span aria-hidden="true">→</span></a>
              <button type="button" className="site-action" disabled>Disabled action</button>
            </div>
          </article>
          <article className="interaction-demo">
            <h2 className="home-hero-line"><span>Directional typography</span></h2>
            <p>Reload to replay the heading entrance.</p>
          </article>
          <article className="interaction-demo">
            <h2>Clipping and perspective</h2>
            <figure className="interaction-perspective">
              <ToolingPhoto photo={servicePhotos.manufacturing} />
              <figcaption>{servicePhotos.manufacturing.caption}</figcaption>
            </figure>
          </article>
          <article className="interaction-demo">
            <h2>Metallic light and detail</h2>
            <figure className="interaction-sweep">
              <ToolingPhoto photo={servicePhotos.repair} />
              <figcaption>{servicePhotos.repair.caption}</figcaption>
            </figure>
          </article>
        </section>
        <section id="lab-drawing" className="interaction-lab-blueprint" aria-labelledby="lab-blueprint-title">
          <h2 id="lab-blueprint-title">Blueprint and annotation controls</h2>
          <BlueprintSequence />
        </section>
        <ManufacturingStory />
      </main>
    </div>
  );
}
