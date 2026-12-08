"use client";

import { useRef, useState } from "react";

type PreviewPanel = "quote" | "capabilities";

export function PreviewActions() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<PreviewPanel>("quote");

  function openPanel(nextPanel: PreviewPanel) {
    setPanel(nextPanel);
    dialog.current?.showModal();
  }

  return (
    <>
      <div className="preview-actions">
        <button type="button" aria-haspopup="dialog" className="preview-quote" onClick={() => openPanel("quote")}>
          Request a Quote <span className="preview-cta-arrow" aria-hidden="true">→</span>
        </button>
        <button type="button" aria-haspopup="dialog" className="preview-capabilities" onClick={() => openPanel("capabilities")}>
          Explore Capabilities <span aria-hidden="true">→</span>
        </button>
      </div>
      <dialog ref={dialog} className="preview-dialog" aria-labelledby="preview-dialog-title">
        <div className="preview-dialog-heading">
          <h2 id="preview-dialog-title">{panel === "quote" ? "Request a Quote" : "Toolroom Capabilities"}</h2>
          <form method="dialog"><button type="submit">Close</button></form>
        </div>
        {panel === "quote" ? (
          <p>This is a design preview. Quote submissions are unavailable.</p>
        ) : (
          <dl>
            <dt>In-house</dt>
            <dd>Conventional milling, lathe work, grinding, drilling, and toolroom fitting.</dd>
            <dt>Partner-supported</dt>
            <dd>CNC machining, EDM, and wire EDM.</dd>
          </dl>
        )}
      </dialog>
    </>
  );
}
