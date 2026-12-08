import { useId } from "react";
import { cameras, mouldParts, surfaceFinishes, type CameraView, type Finish, type PartId, type ViewMode } from "./config";
import type { CameraRequest } from "./scene";

const modes: readonly { id: ViewMode; label: string }[] = [
  { id: "metallic", label: "Metallic" },
  { id: "blueprint", label: "Blueprint" },
  { id: "exploded", label: "Exploded" },
];

type ControlsProps = {
  ready: boolean;
  mode: ViewMode;
  finish: Finish;
  separation: number;
  part: PartId | null;
  camera: CameraRequest;
  setMode: (mode: ViewMode) => void;
  setFinish: (finish: Finish) => void;
  setSeparation: (value: number, immediate?: boolean) => void;
  setPart: (part: PartId | null) => void;
  setCamera: (view: CameraView) => void;
  zoom: (step: number) => void;
  resetCamera: () => void;
  reset: () => void;
};

export function ViewerControls(props: ControlsProps) {
  const id = useId();
  const selected = mouldParts.find(part => part.id === props.part);
  const percent = Math.round(props.separation * 100);
  return (
    <aside className="engineering-controls" aria-label="Engineering controls">
      <fieldset disabled={!props.ready}>
        <legend>Visualization</legend>
        <div className="engineering-segments">
          {modes.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={props.mode === id} onClick={() => props.setMode(id)}>{label}</button>
          ))}
        </div>
      </fieldset>

      <fieldset disabled={!props.ready}>
        <legend>Assembly</legend>
        <label className="engineering-range">
          <span>Separation <span aria-hidden="true">{percent}%</span></span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={percent}
            aria-label="Assembly separation"
            aria-valuetext={`${percent}% separated`}
            onChange={event => props.setSeparation(Number(event.target.value) / 100, true)}
          />
        </label>
        <div className="engineering-button-row">
          <button type="button" onClick={() => props.setSeparation(0)}>Assemble</button>
          <button type="button" onClick={() => props.setSeparation(1)}>Explode</button>
        </div>
      </fieldset>

      <fieldset disabled={!props.ready}>
        <legend>Camera</legend>
        <div className="engineering-select">
          <label htmlFor={`${id}-view`}>Camera view</label>
          <select id={`${id}-view`} value={props.camera.view} onChange={event => props.setCamera(event.target.value as CameraView)}>
            {Object.entries(cameras).map(([id, option]) => <option key={id} value={id}>{option.name}</option>)}
          </select>
        </div>
        <div className="engineering-button-row">
          <button type="button" onClick={() => props.zoom(-.15)} disabled={props.camera.zoom <= .71}>Zoom out</button>
          <button type="button" onClick={() => props.zoom(.15)} disabled={props.camera.zoom >= 1.39}>Zoom in</button>
          <button type="button" onClick={props.resetCamera}>Reset camera</button>
        </div>
      </fieldset>

      <fieldset disabled={!props.ready}>
        <legend>Surface and components</legend>
        <div className="engineering-select">
          <label htmlFor={`${id}-finish`}>Surface finish</label>
          <select id={`${id}-finish`} value={props.finish} onChange={event => props.setFinish(event.target.value as Finish)}>
            {surfaceFinishes.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select>
        </div>
        <div className="engineering-select">
          <label htmlFor={`${id}-part`}>Component</label>
          <select id={`${id}-part`} value={props.part ?? ""} onChange={event => props.setPart((event.target.value || null) as PartId | null)}>
            <option value="">Entire mould</option>
            {mouldParts.map(part => <option key={part.id} value={part.id}>{part.name}</option>)}
          </select>
        </div>
        <div role="status" className="engineering-component-info">
          <strong>{selected?.name ?? "Conceptual injection mould"}</strong>
          <p>{selected?.purpose ?? "Select a component here or pick it in the 3D view."}</p>
        </div>
        <button type="button" onClick={props.reset}>Reset viewer</button>
      </fieldset>
    </aside>
  );
}
