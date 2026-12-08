"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { unitProgress, type AssemblyPose } from "./assembly";
import { homepageStory, injectionCycle, type CameraView, type Finish, type PartId, type ViewMode } from "./config";
import { loadMould, type LoadedMould } from "./model";
import { EngineeringScene, type CameraRequest } from "./scene";
import { ViewerControls } from "./viewer-controls";

const startPose = { separation: 0, immediate: true, cycle: null as number | null };
const startCamera: CameraRequest = { view: "iso", revision: 0, zoom: 1 };

function useStageVisibility() {
  const anchor = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!anchor.current) return;
    let intersecting = true;
    function update() {
      setVisible(intersecting && !document.hidden);
    }
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      update();
    });
    observer.observe(anchor.current);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return [anchor, visible] as const;
}

function StoryGuide({ follow, current, onStep, onToggle }: {
  follow: boolean; current: number; onStep: (index: number) => void; onToggle: () => void;
}) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!follow || !list.current) return;
    const steps = list.current.querySelectorAll("li");
    let observer: IntersectionObserver | undefined;
    function observe() {
      observer?.disconnect();
      const centre = Math.floor(window.innerHeight / 2);
      const bottom = window.innerHeight - centre - 2;
      observer = new IntersectionObserver(entries => {
        const entered = entries.find(entry => entry.isIntersecting);
        if (entered) onStep(Number((entered.target as HTMLElement).dataset.step));
      }, { rootMargin: `-${centre}px 0px -${bottom}px 0px` });
      steps.forEach(item => observer?.observe(item));
    }
    observe();
    window.addEventListener("resize", observe);
    return () => {
      window.removeEventListener("resize", observe);
      observer?.disconnect();
    };
  }, [follow, onStep]);

  return (
    <div className="engineering-guide">
      <button type="button" aria-pressed={follow} onClick={onToggle}>Follow scroll</button>
      <ol ref={list}>
        {homepageStory.map(({ title, detail }, index) => (
          <li key={title} data-step={index} data-current={index === current}>
            <button type="button" aria-pressed={index === current} onClick={() => {
              if (follow) onToggle();
              onStep(index);
            }}>{title}</button>
            <p>{detail}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Workbench({ guided, onFailure }: { guided: boolean; onFailure: (message: string) => void }) {
  const [model, setModel] = useState<LoadedMould | null>(null);
  const [view, setView] = useState<ViewMode>("metallic");
  const [finish, setFinish] = useState<Finish>("studio");
  const [part, setPart] = useState<PartId | null>(null);
  const [camera, setCamera] = useState(startCamera);
  const [animation, setAnimation] = useState(startPose);
  const [follow, setFollow] = useState(guided);
  const [story, setStory] = useState(-1);
  const [anchor, visible] = useStageVisibility();

  useEffect(() => {
    const request = new AbortController();
    let asset: LoadedMould | undefined;
    loadMould(request.signal).then(loaded => {
      if (request.signal.aborted) {
        loaded.dispose();
        return;
      }
      asset = loaded;
      setModel(loaded);
    }).catch(() => {
      if (!request.signal.aborted) onFailure("The 3D model could not load. You can retry or use the static view.");
    });
    return () => {
      request.abort();
      asset?.dispose();
    };
  }, [onFailure]);

  const { cycle, separation, immediate } = animation;
  const target = useMemo<AssemblyPose>(() => {
    const step = cycle === null ? undefined : injectionCycle[cycle];
    return { separation, open: step?.open ?? 0, eject: step?.eject ?? 0, reveal: step?.reveal ?? 0 };
  }, [cycle, separation]);

  const stopGuide = useCallback(() => {
    setFollow(false);
    setStory(-1);
  }, []);

  const applyStory = useCallback((index: number) => {
    const step = homepageStory[index];
    setStory(index);
    setPart(step.part);
    setView(step.mode);
    setAnimation({ separation: step.separation, immediate: false, cycle: step.cycle });
    if (step.cycle === 5) setCamera(previous => ({ view: "full", revision: previous.revision + 1, zoom: 1 }));
  }, []);

  const changeMode = (mode: ViewMode) => {
    stopGuide();
    setView(mode);
    if (mode === "exploded") {
      setAnimation({ separation: 1, immediate: false, cycle: null });
      if (part === "PlasticHousing") setPart(null);
    }
  };

  function separate(progress: number, snap = false) {
    stopGuide();
    setAnimation({ separation: unitProgress(progress), immediate: snap, cycle: null });
    if (view !== "blueprint") setView(progress > 0 ? "exploded" : "metallic");
    if (progress === 0 || part === "PlasticHousing") setPart(null);
  }

  function select(selected: PartId | null) {
    stopGuide();
    setPart(selected);
    if (selected === "PlasticHousing") {
      playCycle(5, selected);
    } else if (selected && !["FixedClamp", "LocatingRing", "MovingClamp"].includes(selected) && separation < .32) {
      setView(view === "blueprint" ? "blueprint" : "exploded");
      setAnimation({ separation: .84, immediate: false, cycle: null });
    }
  }

  function chooseCamera(view: CameraView) {
    stopGuide();
    setCamera(previous => ({ view, revision: previous.revision + 1, zoom: 1 }));
    if (view === "detail") {
      setAnimation({ separation: .79, immediate: false, cycle: null });
      if (part === "PlasticHousing") setPart(null);
    }
  }

  function playCycle(index: number, selected: PartId | null = null) {
    stopGuide();
    setPart(selected);
    setAnimation({ separation: 0, immediate: false, cycle: index });
    setView("metallic");
    if (index === 5) setCamera(previous => ({ view: "full", revision: previous.revision + 1, zoom: 1 }));
  }

  function reset() {
    stopGuide();
    setPart(null);
    setView("metallic");
    setFinish("studio");
    setAnimation({ ...startPose, immediate: false });
    setCamera(previous => ({ ...startCamera, revision: previous.revision + 1 }));
  }

  const contextLost = useCallback(() => {
    onFailure("The 3D connection was lost. You can retry or use the static view.");
  }, [onFailure]);

  return (
    <div className={`engineering-workbench${guided ? " engineering-workbench-guided" : ""}`}>
      <div className="engineering-view-column">
        <div className="engineering-stage-and-guide">
          <div className="engineering-stage-wrap">
            <div className="engineering-stage" ref={anchor} role="group" aria-label="Interactive mould visualization" data-mode={view} data-live={Boolean(model)}>
              <div className="engineering-stage-label" aria-hidden="true">{view === "blueprint" ? "Blueprint view" : "Conceptual mould"}</div>
              {model ? (
                <EngineeringScene model={model} target={target} mode={view} finish={finish} selection={part}
                  camera={camera} visible={visible} immediate={immediate} onSelect={select} onOrbit={stopGuide} onContextLoss={contextLost} />
              ) : (
                <div className="engineering-loading">
                  <Image src="/home/motion/blueprint-metal.webp" alt="" width={900} height={600} unoptimized />
                  <p role="status">Loading the 3D mould…</p>
                </div>
              )}
            </div>
            <p className="engineering-stage-instructions">Drag to orbit. Use the camera controls to change view or zoom.</p>
          </div>
          {guided && model && <StoryGuide follow={follow} current={story} onStep={applyStory} onToggle={() => setFollow(!follow)} />}
        </div>

        <section className="engineering-cycle" aria-label="Illustrative moulding cycle">
          <h2>Moulding cycle</h2>
          <p>Illustrative sequence for an appliance housing.</p>
          <ol>
            {injectionCycle.map(({ title }, index) => (
              <li key={title}>
                <button type="button" disabled={!model} aria-pressed={cycle === index} onClick={() => playCycle(index)}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{title}
                </button>
              </li>
            ))}
          </ol>
          {cycle !== null && <p role="status">{injectionCycle[cycle].detail}</p>}
        </section>
      </div>

      <ViewerControls ready={Boolean(model)} mode={view} finish={finish} separation={separation} part={part} camera={camera}
        setMode={changeMode} setFinish={value => { stopGuide(); setFinish(value); }} setSeparation={separate} setPart={select}
        setCamera={chooseCamera} zoom={step => {
          stopGuide();
          setCamera(previous => ({ ...previous, zoom: Math.min(1.4, Math.max(.7, previous.zoom + step)) }));
        }} resetCamera={() => chooseCamera("iso")} reset={reset} />
    </div>
  );
}
