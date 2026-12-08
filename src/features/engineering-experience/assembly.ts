import type { Part } from "./config";

export type AssemblyPose = { separation: number; open: number; eject: number; reveal: number };

export function unitProgress(value: number) {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

export function blendPose(start: AssemblyPose, end: AssemblyPose, progress: number): AssemblyPose {
  const mix = unitProgress(progress);
  return {
    separation: start.separation + (end.separation - start.separation) * mix,
    open: start.open + (end.open - start.open) * mix,
    eject: start.eject + (end.eject - start.eject) * mix,
    reveal: start.reveal + (end.reveal - start.reveal) * mix,
  };
}

export function verticalTravel(part: Part, pose: AssemblyPose) {
  if (part.product) return .56 * pose.eject + .24 * Math.sin(pose.reveal * Math.PI);
  return part.travel * pose.separation + (part.fixed ? 2.5 * pose.open : 0) + (part.ejecting ? .22 * pose.eject : 0);
}

export function productIsVisible(pose: AssemblyPose) {
  return pose.open >= .78 && pose.eject > .03 && pose.separation < .32;
}
