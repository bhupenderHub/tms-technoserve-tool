import type { CSSProperties } from "react";

export const motionTiming = {
  response: 180,
  entrance: 420,
  scene: 620,
  light: 1120,
  stagger: 65,
  ease: [0.22, 0.76, 0.25, 1] as [number, number, number, number],
};

export const homeMotionStyle = {
  "--motion-response": `${motionTiming.response}ms`,
  "--motion-entrance": `${motionTiming.entrance}ms`,
  "--motion-scene": `${motionTiming.scene}ms`,
  "--motion-light": `${motionTiming.light}ms`,
  "--motion-stagger": `${motionTiming.stagger}ms`,
  "--motion-ease": `cubic-bezier(${motionTiming.ease.join(",")})`,
} as CSSProperties;
