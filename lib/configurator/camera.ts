import type { BadkamerGrootte, ConfigOnderdeelKey } from "./types";

export interface CameraPose {
  x: number;
  y: number;
  scale: number;
  /** Subtle tilt only — iso art is 2D. */
  rotateY: number;
  rotateX: number;
}

export const overviewCamera: CameraPose = {
  x: 0,
  y: 0,
  scale: 1.55,
  rotateY: 0,
  rotateX: 0,
};

/** Pan/zoom framing toward each fixture — no heavy 3D orbit. */
export const cameraByPart: Record<ConfigOnderdeelKey, CameraPose> = {
  wastafel: { x: 90, y: 70, scale: 1.9, rotateY: 3, rotateX: 1 },
  douche: { x: 110, y: -40, scale: 1.88, rotateY: 4, rotateX: 1 },
  bad: { x: -100, y: 75, scale: 1.85, rotateY: -3, rotateX: 1 },
  wc: { x: -115, y: 30, scale: 1.92, rotateY: -4, rotateX: 1 },
  radiator: { x: -80, y: -55, scale: 1.86, rotateY: -3, rotateX: 0 },
  vloerTegels: { x: 0, y: 85, scale: 1.78, rotateY: 0, rotateX: 2 },
  wandTegels: { x: 25, y: -60, scale: 1.75, rotateY: 2, rotateX: 0 },
};

const sizeOverviewScale: Record<BadkamerGrootte, number> = {
  klein: 0.92,
  middel: 1,
  groot: 1.1,
};

export function cameraFor(
  active: ConfigOnderdeelKey | null,
  options?: { overview?: boolean; grootte?: BadkamerGrootte },
): CameraPose {
  const grootte = options?.grootte ?? "middel";
  const sizeMul = sizeOverviewScale[grootte];

  if (options?.overview || !active) {
    return {
      ...overviewCamera,
      scale: overviewCamera.scale * sizeMul,
    };
  }

  return cameraByPart[active];
}
