import { manufacturingVisuals } from "@/content/home-visuals";
import { ToolingPhoto } from "./tooling-photo";

export function ManufacturingStory() {
  return (
    <section className="home-manufacturing-sequence" aria-labelledby="manufacturing-story">
      <div className="manufacturing-story-intro">
        <h3 id="manufacturing-story">How the tooling takes shape</h3>
        <p className="home-visual-credit">Conceptual manufacturing sequence</p>
      </div>
      <ol role="list">
        {manufacturingVisuals.map(({ title, detail, image }, index) => (
          <li key={title} className="manufacturing-stage">
            <div className="manufacturing-stage-copy">
              <span className="manufacturing-stage-index" aria-hidden="true">0{index + 1}</span>
              <h4>{title}</h4>
              <p>{detail}</p>
            </div>
            <ToolingPhoto photo={image} />
          </li>
        ))}
      </ol>
    </section>
  );
}
