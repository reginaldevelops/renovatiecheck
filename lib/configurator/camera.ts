import type { ConfigOnderdeelKey } from "./types";

export interface CameraPose {
  rotateY: number;
  rotateX: number;
  scale: number;
  x: number;
  y: number;
}

/** Overview pose — room fills the canvas. */
export const overviewCamera: CameraPose = {
  rotateY: -6,
  rotateX: 10,
  scale: 1.85,
  x: 0,
  y: 8,
};

/** Per-part focus: orbit + zoom so you "stand in front of" the object. */
export const cameraByPart: Record<ConfigOnderdeelKey, CameraPose> = {
  wastafel: {
    rotateY: 32,
    rotateX: 12,
    scale: 2.45,
    x: 120,
    y: 55,
  },
  douche: {
    rotateY: 38,
    rotateX: 8,
    scale: 2.35,
    x: 140,
    y: -30,
  },
  bad: {
    rotateY: -34,
    rotateX: 14,
    scale: 2.3,
    x: -110,
    y: 70,
  },
  wc: {
    rotateY: -42,
    rotateX: 10,
    scale: 2.4,
    x: -130,
    y: -5,
  },
  radiator: {
    rotateY: -40,
    rotateX: 6,
    scale: 2.35,
    x: -95,
    y: -40,
  },
  vloerTegels: {
    rotateY: 0,
    rotateX: 32,
    scale: 2.15,
    x: 0,
    y: 90,
  },
  wandTegels: {
    rotateY: 18,
    rotateX: 2,
    scale: 2.1,
    x: 30,
    y: -55,
  },
};

export function cameraFor(
  active: ConfigOnderdeelKey | null,
): CameraPose {
  if (!active) return overviewCamera;
  return cameraByPart[active];
}
