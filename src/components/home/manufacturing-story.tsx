import { approvedPhoto, businessAssets } from "@/content/business-assets";
import { manufacturingVisuals } from "@/content/home-visuals";
import { ToolingPhoto } from "./tooling-photo";

export function ManufacturingStory() {
  const stages = manufacturingVisuals.map(stage => ({
    ...stage, photo: approvedPhoto(businessAssets.manufacturing?.[stage.id]),
  }));
  const hasApprovedPhotos = stages.some(stage => stage.photo);
  return (
    <section className="home-manufacturing-sequence" aria-labelledby="manufacturing-story">
      <div className="manufacturing-story-intro">
        <h3 id="manufacturing-story">How the tooling takes shape</h3>
        {!hasApprovedPhotos && <p className="home-visual-credit">Conceptual manufacturing sequence</p>}
      </div>
      <ol role="list">
        {stages.map(({ id, title, detail, image, photo }, index) => (
          <li key={id} className="manufacturing-stage">
            <div className="manufacturing-stage-copy">
              <span className="manufacturing-stage-index" aria-hidden="true">0{index + 1}</span>
              <h4>{title}</h4>
              <p>{detail}</p>
            </div>
            <figure>
              <ToolingPhoto photo={photo ?? image} sizes="(max-width: 860px) 92vw, (max-width: 1440px) 56vw, 790px" />
              {hasApprovedPhotos && <figcaption className="home-visual-credit">{photo?.credit ?? "Conceptual manufacturing illustration"}</figcaption>}
            </figure>
          </li>
        ))}
      </ol>
    </section>
  );
}
