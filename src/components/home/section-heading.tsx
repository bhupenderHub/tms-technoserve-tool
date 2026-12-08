import type { ReactNode } from "react";

export function SectionHeading({ id, label, children }: { id: string; label?: string; children: ReactNode }) {
  return (
    <div className="home-section-heading">
      {label && <p className="home-label">{label}</p>}
      <h2 className="home-display" id={id}>{children}</h2>
    </div>
  );
}
