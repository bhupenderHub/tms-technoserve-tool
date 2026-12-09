import type { CSSProperties } from "react";

export const motionTiming = {
  response: 160,
  standard: 260,
  entrance: 420,
  scene: 620,
  light: 1120,
  stagger: 65,
  cinematic: 720,
  ease: [0.22, 0.76, 0.25, 1] as [number, number, number, number],
};

export const motionStyle = {
  "--motion-mechanical-ease": "cubic-bezier(.42, 0, .25, 1)",
  "--motion-image-ease": "cubic-bezier(.28, .65, .22, 1)",
  "--motion-standard": `${motionTiming.standard}ms`,
  "--motion-cinematic": `${motionTiming.cinematic}ms`,
  "--motion-response": `${motionTiming.response}ms`,
  "--motion-entrance": `${motionTiming.entrance}ms`,
  "--motion-scene": `${motionTiming.scene}ms`,
  "--motion-light": `${motionTiming.light}ms`,
  "--motion-stagger": `${motionTiming.stagger}ms`,
  "--motion-ease": `cubic-bezier(${motionTiming.ease.join(",")})`,
} as CSSProperties;
