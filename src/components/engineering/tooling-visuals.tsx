import Image from "next/image";
import "./tooling-visuals.css";

export function Masterpiece() {
  return (
    <figure className="masterpiece-visual">
      <div className="masterpiece-image">
        <Image
          src="/preview/masterpiece.webp"
          alt="Conceptual machined steel injection mould with a polished circular cavity and corner guide pillars"
          fill
          sizes="(max-width: 752px) 100vw, 90vw"
          preload
          fetchPriority="high"
        />
        <p className="masterpiece-callout cavity-callout" aria-hidden="true">Polished cavity</p>
        <p className="masterpiece-callout guide-callout" aria-hidden="true">Guide pillar</p>
      </div>
      <span className="masterpiece-inspection-light" aria-hidden="true" />
      <figcaption>AI-generated tooling concept</figcaption>
    </figure>
  );
}

export function SteelToProduct({ eager = false }: { eager?: boolean }) {
  return (
    <figure className="steel-visual">
      <div className="steel-image">
        <Image
          src="/preview/steel.webp"
          alt="A conceptual steel mould beside an ivory plastic mixer grinder housing showing corresponding circular profiles"
          width={1536}
          height={1024}
          sizes="(max-width: 690px) 90vw, (max-width: 1200px) 48vw, 620px"
          preload={eager}
        />
        <p className="steel-callout steel-cavity" aria-hidden="true">Cavity profile</p>
        <p className="steel-callout steel-rib" aria-hidden="true">Moulded ribs</p>
      </div>
      <figcaption>
        <div className="steel-comparison">
          <div><strong>Machined steel mould</strong><span>Tooling shapes the housing.</span></div>
          <span className="steel-transfer" aria-hidden="true">→</span>
          <div><strong>Moulded polymer housing</strong><span>Ribs and bosses form inside the shell.</span></div>
        </div>
        <p className="preview-credit">AI-generated tooling and part concept</p>
      </figcaption>
    </figure>
  );
}
