import { Masterpiece, SteelToProduct } from "@/components/engineering/tooling-visuals";
import { founderExperience, type HeroPreview } from "@/content/hero-previews";
import { MouldAnatomy } from "@/components/engineering/mould-anatomy";
import { PreviewActions } from "@/components/preview/preview-actions";

function PreviewCopy({ preview }: { preview: HeroPreview }) {
  const showExperienceInline = preview.slug === "v3-anatomy";

  return (
    <div className="preview-copy">
      <p className="preview-kicker">Plastic injection mould tooling</p>
      <h1 id="preview-headline">{preview.headline} <em>{preview.accent}</em></h1>
      <div className="preview-copy-detail">
        <p className="preview-lede">{preview.description}</p>
        <PreviewActions />
        {showExperienceInline && <p className="preview-experience">{founderExperience}</p>}
      </div>
    </div>
  );
}

export function HeroPrototype({ preview }: { preview: HeroPreview }) {
  switch (preview.slug) {
    case "v3-masterpiece":
      return (
        <main className="masterpiece-stage" aria-labelledby="preview-headline">
          <Masterpiece />
          <div className="preview-shell masterpiece-layout">
            <PreviewCopy preview={preview} />
            <p className="preview-experience">{founderExperience}</p>
          </div>
        </main>
      );
    case "v3-anatomy":
      return (
        <main className="preview-shell anatomy-layout" aria-labelledby="preview-headline">
          <PreviewCopy preview={preview} />
          <MouldAnatomy eager />
        </main>
      );
    case "v3-steel-to-product":
      return (
        <main className="preview-shell steel-layout" aria-labelledby="preview-headline">
          <PreviewCopy preview={preview} />
          <SteelToProduct eager />
          <p className="preview-experience">{founderExperience}</p>
        </main>
      );
  }
}
