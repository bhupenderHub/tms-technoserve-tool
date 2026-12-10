"use client";

import Image from "next/image";
import { useState } from "react";
import { blueprintStages } from "@/content/home-visuals";

export function BlueprintSequence() {
  const [stage, setStage] = useState(2);

  return (
    <figure className="blueprint-figure" data-stage={stage}>
      <div className="blueprint-view" role="img" aria-label="Blueprint and steel render of the same conceptual mould assembly">
        <Image
          className="blueprint-outline"
          src="/home/motion/blueprint-lines.svg"
          alt=""
          width={900}
          height={600}
          unoptimized
        />
        <svg className="blueprint-datum" viewBox="0 0 900 600" aria-hidden="true">
          <path d="M450 52V556M110 385H790M144 490l435-214" />
          <circle cx="450" cy="165" r="9" />
          <circle cx="576" cy="385" r="8" />
        </svg>
        <Image
          className="blueprint-metal"
          src="/home/motion/blueprint-metal.webp"
          alt=""
          width={900}
          height={600}
          sizes="(max-width: 768px) 92vw, (max-width: 1440px) 58vw, 840px"
        />
        <svg className="blueprint-notes" viewBox="0 0 900 600" aria-hidden="true">
          <path d="M450 165 503 96h134M163 445l-30 41H35" pathLength="1" />
          <circle cx="450" cy="165" r="5" />
          <circle cx="163" cy="445" r="5" />
        </svg>
        <div className="blueprint-ring-label" aria-hidden="true">Locating ring</div>
        <div className="blueprint-plate-label" aria-hidden="true">Moving plate</div>
      </div>
      <div className="blueprint-steps" role="group" aria-label="Blueprint to steel stages">
        {blueprintStages.map(({ name }, index) => (
          <button key={name} type="button" aria-pressed={stage === index} onClick={() => setStage(index)}>{name}</button>
        ))}
      </div>
      <figcaption>
        <p className="blueprint-stage-detail" aria-live="polite">{blueprintStages[stage].detail}</p>
        <p className="home-visual-credit">Conceptual mould · Shared geometry</p>
      </figcaption>
    </figure>
  );
}
