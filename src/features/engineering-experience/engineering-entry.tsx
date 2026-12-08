"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import "./engineering.css";

const Workbench = dynamic(() => import("./workbench"), {
  ssr: false,
  loading: () => <div className="engineering-stage engineering-startup" role="status">Starting the 3D viewer…</div>,
});

const staticMedia = "(prefers-reduced-motion: reduce), (max-width: 40rem)";

class ViewerBoundary extends Component<{ children: ReactNode; onFailure: (message: string) => void }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure("The 3D viewer could not start. You can retry or use the static view.");
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function unavailableReason() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return "Reduced motion is on. The static view includes the same component descriptions.";
  }
  const { hardwareConcurrency, deviceMemory } = navigator as Navigator & { deviceMemory?: number };
  if (matchMedia("(max-width: 40rem)").matches || hardwareConcurrency <= 2 || (deviceMemory && deviceMemory <= 2)) {
    return "This device is using the lightweight static view.";
  }
  const probe = document.createElement("canvas").getContext("webgl2");
  if (!probe) return "WebGL 2 is unavailable. Use the static view to inspect the mould.";
  probe.getExtension("WEBGL_lose_context")?.loseContext();
  return "";
}

export function EngineeringEntry({ children, guided = false }: { children: ReactNode; guided?: boolean }) {
  const [active, setActive] = useState(false);
  const [message, setMessage] = useState("");
  const id = useId();
  const toggle = useRef<HTMLButtonElement>(null);

  const fallback = useCallback((reason: string) => {
    setActive(false);
    setMessage(reason);
    toggle.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!active) return;
    const media = matchMedia(staticMedia);
    const change = (event: MediaQueryListEvent) => {
      if (event.matches) fallback("The viewer switched to the static view for this display or motion preference.");
    };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, [active, fallback]);

  function toggleViewer() {
    if (active) {
      fallback("Static view selected.");
      return;
    }
    const reason = unavailableReason();
    setMessage(reason);
    if (!reason) setActive(true);
  }

  return (
    <div className="engineering-entry">
      <div className="engineering-entry-actions">
        <button ref={toggle} type="button" className="engineering-primary" aria-controls={id} aria-expanded={active} onClick={toggleViewer}>
          {active ? "Use static view" : "Open 3D viewer"} <span aria-hidden="true">{active ? "−" : "→"}</span>
        </button>
        {guided && <a href="#appliance-tooling" className="engineering-skip">Skip to appliance tooling <span aria-hidden="true">↓</span></a>}
        <p className="engineering-message" role="status">{message}</p>
      </div>
      <div id={id}>
        {active ? <ViewerBoundary onFailure={fallback}><Workbench guided={guided} onFailure={fallback} /></ViewerBoundary> : children}
      </div>
    </div>
  );
}
