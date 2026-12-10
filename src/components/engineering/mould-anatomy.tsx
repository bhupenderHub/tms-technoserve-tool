"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { conceptualMould, type MouldAssembly } from "@/content/mould-anatomy";
import "./mould-anatomy.css";

export function MouldAnatomy({ eager = false, assembly = conceptualMould }: { eager?: boolean; assembly?: MouldAssembly }) {
  const [assembled, setAssembled] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const { width, height, parts } = assembly;
  const inspectedPart = parts.find(part => part.id === selected);

  function assemble() {
    setSelected(null);
    setAssembled(true);
  }

  function inspect(part: string) {
    setAssembled(false);
    setSelected(selected === part ? null : part);
  }

  return (
    <figure className="anatomy-figure">
      <div className="anatomy-control">
        <div className="anatomy-modes" role="group" aria-label="Mould assembly view">
          <button type="button" aria-pressed={!assembled} onClick={() => setAssembled(false)}>Exploded</button>
          <button type="button" aria-pressed={assembled} onClick={assemble}>Assembled</button>
        </div>
      </div>
      <div className="anatomy-diagram">
        <div
          className="anatomy-viewport"
          style={{ aspectRatio: `${width} / ${height}` }}
          data-assembled={assembled}
          role="img"
          aria-label={assembled ? "Assembled conceptual mould" : "Exploded conceptual mould"}
        >
          {parts.map((part, index) => (
            <Image
              key={part.id}
              className="anatomy-layer"
              src={part.image}
              alt=""
              width={width}
              height={height}
              loading={eager ? "eager" : "lazy"}
              sizes="(max-width: 768px) 90vw, (max-width: 1440px) 48vw, 680px"
              style={{ "--assembly-travel": part.travel, zIndex: parts.length - index } as CSSProperties}
              data-dimmed={selected !== null && selected !== part.id}
              data-active={selected === part.id}
            />
          ))}
        </div>
        <ol className="anatomy-parts" aria-label="Mould components">
          {parts.map((part) => (
            <li key={part.id}>
              <button type="button" aria-pressed={selected === part.id} onClick={() => inspect(part.id)}>
                <span className="part-name">{part.name}</span>
                <span className="part-function">{part.function}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <figcaption>
        Procedural tooling model · Conceptual geometry
        <span className="sr-only" role="status">{inspectedPart?.name ?? (assembled ? "Assembled view" : "Exploded view")}</span>
      </figcaption>
    </figure>
  );
}
