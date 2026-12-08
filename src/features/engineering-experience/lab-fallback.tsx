import Image from "next/image";
import { mouldParts } from "./config";

export function LabFallback() {
  return (
    <div className="engineering-workbench engineering-static">
      <figure className="engineering-static-figure">
        <div className="engineering-stage">
          <div className="engineering-stage-label">Conceptual mould · Static view</div>
          <Image
            className="engineering-static-model"
            src="/home/motion/blueprint-metal.webp"
            alt="Assembled conceptual steel injection mould with locating ring and clamping plates"
            width={900}
            height={600}
            preload
            unoptimized
          />
        </div>
        <figcaption>Conceptual tooling model. Component locations are illustrative.</figcaption>
      </figure>
      <div className="engineering-static-index" aria-label="Component descriptions">
        <h2>Component index</h2>
        <p>Open a component to see its role in the mould.</p>
        {mouldParts.map(({ id, name, purpose }) => (
          <details key={id}>
            <summary>{name}</summary>
            <p>{purpose}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
