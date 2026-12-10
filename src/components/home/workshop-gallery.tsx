"use client";

import { useState } from "react";
import { ToolingPhoto } from "@/components/home/tooling-photo";
import type { ToolingPhoto as Photo } from "@/content/home-visuals";

type WorkshopView = Photo & { label: string; caption: string };

export function WorkshopGallery({ views }: { views: readonly WorkshopView[] }) {
  const [selected, setSelected] = useState(0);
  const view = views[selected];

  return (
    <div className="workshop-gallery">
      <div className="workshop-gallery-controls" role="group" aria-label="Workshop gallery">
        {views.map(({ label }, index) => (
          <button key={label} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
            {label}
          </button>
        ))}
      </div>
      <figure className="home-toolroom-image">
        <ToolingPhoto key={view.src} photo={view} />
        <figcaption aria-live="polite">{view.caption}</figcaption>
      </figure>
    </div>
  );
}
