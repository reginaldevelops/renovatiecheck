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
  klein: { width: 2.3, depth: 2.1, height: 2.45 },
  middel: { width: 2.9, depth: 2.5, height: 2.45 },
  groot: { width: 3.6, depth: 3.0, height: 2.45 },
};

function pullBack(position: Vec3, lookAt: Vec3, factor: number): Vec3 {
  return {
    x: lookAt.x + (position.x - lookAt.x) * factor,
    y: lookAt.y + (position.y - lookAt.y) * factor,
    z: lookAt.z + (position.z - lookAt.z) * factor,
  };
}

export function overviewCamera(grootte: BadkamerGrootte): CameraTarget {
  const { width, depth } = roomSize[grootte];
  const lookAt = { x: 0, y: 0.95, z: -depth * 0.02 };
  const position = {
    x: width * 0.62,
    y: 2.35,
    z: depth * 1.15,
  };
  return { position, lookAt };
}

/** Stand in front of each fixture — intentionally a bit pulled back. */
export function focusCamera(
  key: ConfigOnderdeelKey,
  grootte: BadkamerGrootte,
): CameraTarget {
  const { width, depth, height } = roomSize[grootte];
  const left = -width / 2;
  const back = -depth / 2;
  const right = width / 2;

  let lookAt: Vec3;
  let position: Vec3;

  switch (key) {
    case "wastafel":
      lookAt = { x: left + 0.2, y: 0.95, z: depth * 0.12 };
      position = { x: left + 1.45, y: 1.45, z: depth * 0.22 };
      break;
    case "douche":
      lookAt = { x: left + 0.5, y: 1.15, z: back + 0.5 };
      position = { x: left + 1.7, y: 1.65, z: back + 1.7 };
      break;
    case "bad":
      lookAt = { x: right * 0.2, y: 0.45, z: 0 };
      position = { x: 0.2, y: 1.55, z: depth * 0.55 };
      break;
    case "wc":
      lookAt = { x: right - 0.5, y: 0.7, z: back + 0.35 };
      position = { x: right - 0.2, y: 1.45, z: back + 1.65 };
      break;
    case "radiator":
      lookAt = { x: right - 0.05, y: 1.1, z: 0 };
      position = { x: right - 1.45, y: 1.5, z: 0.35 };
      break;
    case "vloerTegels":
      lookAt = { x: 0, y: 0, z: 0 };
      position = { x: 0.3, y: 2.9, z: depth * 0.7 };
      break;
    case "wandTegels":
      lookAt = { x: 0, y: height * 0.45, z: back + 0.2 };
      position = { x: width * 0.2, y: height * 0.55, z: depth * 0.85 };
      break;
    default:
      return overviewCamera(grootte);
  }

  return {
    position: pullBack(position, lookAt, 1.35),
    lookAt,
  };
}
