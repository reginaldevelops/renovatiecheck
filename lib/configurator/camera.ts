import type { BadkamerGrootte, ConfigOnderdeelKey } from "./types";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraTarget {
  position: Vec3;
  lookAt: Vec3;
}

/** Room footprint in meters (visual scale). */
export const roomSize: Record<
  BadkamerGrootte,
  { width: number; depth: number; height: number }
> = {
  klein: { width: 2.2, depth: 2.0, height: 2.45 },
  middel: { width: 2.8, depth: 2.4, height: 2.45 },
  groot: { width: 3.4, depth: 2.9, height: 2.45 },
};

export function overviewCamera(grootte: BadkamerGrootte): CameraTarget {
  const { width, depth } = roomSize[grootte];
  return {
    position: {
      x: width * 0.55,
      y: 2.15,
      z: depth * 0.95,
    },
    lookAt: { x: 0, y: 0.95, z: -depth * 0.05 },
  };
}

/** Stand in front of each fixture — positions relative to room center. */
export function focusCamera(
  key: ConfigOnderdeelKey,
  grootte: BadkamerGrootte,
): CameraTarget {
  const { width, depth, height } = roomSize[grootte];
  const left = -width / 2;
  const back = -depth / 2;
  const right = width / 2;

  switch (key) {
    case "wastafel":
      return {
        position: { x: left + 1.15, y: 1.35, z: 0.35 },
        lookAt: { x: left + 0.15, y: 0.95, z: 0.15 },
      };
    case "douche":
      return {
        position: { x: left + 1.35, y: 1.55, z: back + 1.4 },
        lookAt: { x: left + 0.45, y: 1.2, z: back + 0.4 },
      };
    case "bad":
      return {
        position: { x: 0.35, y: 1.4, z: depth * 0.35 },
        lookAt: { x: right * 0.25, y: 0.45, z: 0.05 },
      };
    case "wc":
      return {
        position: { x: right - 0.35, y: 1.35, z: back + 1.35 },
        lookAt: { x: right - 0.55, y: 0.7, z: back + 0.25 },
      };
    case "radiator":
      return {
        position: { x: right - 1.2, y: 1.45, z: 0.2 },
        lookAt: { x: right - 0.05, y: 1.15, z: -0.1 },
      };
    case "vloerTegels":
      return {
        position: { x: 0.2, y: 2.6, z: depth * 0.55 },
        lookAt: { x: 0, y: 0, z: 0 },
      };
    case "wandTegels":
      return {
        position: { x: width * 0.15, y: height * 0.55, z: depth * 0.7 },
        lookAt: { x: 0, y: height * 0.45, z: back + 0.2 },
      };
    default:
      return overviewCamera(grootte);
  }
}
