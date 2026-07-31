import { roomSize } from "./camera";
import type {
  BadkamerConfig,
  BadkamerGrootte,
  NatteCelOpstelling,
  WastafelBreedte,
} from "./types";

export interface FixturePose {
  x: number;
  y: number;
  z: number;
  /** Optional yaw in radians. */
  rotY?: number;
}

export interface RoomLayout {
  douche: FixturePose | null;
  wastafel: FixturePose;
  bad: FixturePose | null;
  wc: FixturePose | null;
  radiator: FixturePose;
  doucheSize: number;
  wastafelWidthM: number;
}

const BREEDTE_M: Record<WastafelBreedte, number> = {
  "60cm": 0.6,
  "90cm": 0.9,
  "120cm": 1.2,
};

export function allowedOpstellingen(
  grootte: BadkamerGrootte,
): NatteCelOpstelling[] {
  if (grootte === "klein") return ["douche", "bad"];
  return ["douche", "bad", "beide"];
}

export const opstellingMeta: Record<
  NatteCelOpstelling,
  { label: string; description: string }
> = {
  douche: {
    label: "Alleen douche",
    description: "Compacte natte cel",
  },
  bad: {
    label: "Alleen bad",
    description: "Bad zonder aparte douche",
  },
  beide: {
    label: "Bad + douche",
    description: "Beide, voor middel/groot",
  },
};

/** Max washbasin widths that fit on the free left-wall stretch. */
export function allowedWastafelBreedtes(
  grootte: BadkamerGrootte,
  opstelling: NatteCelOpstelling,
): WastafelBreedte[] {
  const { depth } = roomSize[grootte];
  const hasDouche = opstelling === "douche" || opstelling === "beide";
  const doucheDepth = hasDouche ? (grootte === "klein" ? 0.9 : 1.0) : 0;
  const gap = 0.18;
  const marginFront = 0.12;
  const free = depth - doucheDepth - gap - marginFront;

  if (free >= 1.25) return ["60cm", "90cm", "120cm"];
  if (free >= 0.95) return ["60cm", "90cm"];
  return ["60cm"];
}

export function getRoomLayout(config: BadkamerConfig): RoomLayout {
  const { width, depth } = roomSize[config.badkamerGrootte];
  const left = -width / 2;
  const right = width / 2;
  const back = -depth / 2;
  const front = depth / 2;
  const o = config.onderdelen;
  const opstelling = config.opstelling;

  const hasDouche = opstelling === "douche" || opstelling === "beide";
  const hasBad = opstelling === "bad" || opstelling === "beide";

  const doucheSize =
    config.badkamerGrootte === "klein"
      ? 0.88
      : config.badkamerGrootte === "middel"
        ? 0.95
        : 1.05;

  const wastafelWidthM = BREEDTE_M[o.wastafel.breedte];

  // Keep washbasin on left wall, in front of shower with a clear gap.
  const doucheFrontEdge = hasDouche ? back + doucheSize + 0.06 : back + 0.1;
  const minWastafelZ = doucheFrontEdge + 0.16 + wastafelWidthM / 2;
  const maxWastafelZ = front - 0.12 - wastafelWidthM / 2;
  const wastafelZ = Math.min(
    Math.max(minWastafelZ, front * 0.15),
    Math.max(maxWastafelZ, minWastafelZ),
  );

  let bad: FixturePose | null = null;
  if (hasBad) {
    if (hasDouche) {
      // Bath along the right side, clear of shower + washbasin.
      bad = {
        x: right - (config.badkamerGrootte === "groot" ? 0.85 : 0.7),
        y: 0,
        z: config.onderdelen.wc.aanwezig ? 0.15 : -0.05,
        rotY: 0,
      };
    } else {
      // Bath-only: place in back-left where shower would be.
      bad = {
        x: left + 0.7,
        y: 0,
        z: back + 0.85,
        rotY: Math.PI / 2,
      };
    }
  }

  let radiatorZ = 0.05;
  if (hasBad && hasDouche) {
    radiatorZ = front - 0.55;
  } else if (o.wc.aanwezig) {
    radiatorZ = 0.2;
  }

  return {
    douche: hasDouche
      ? { x: left + doucheSize / 2 + 0.06, y: 0, z: back + doucheSize / 2 + 0.06 }
      : null,
    wastafel: { x: left + 0.28, y: 0, z: wastafelZ },
    bad,
    wc: o.wc.aanwezig
      ? {
          x: right - 0.42,
          y: 0,
          z: back + 0.42,
        }
      : null,
    radiator: { x: right - 0.08, y: 0, z: radiatorZ },
    doucheSize,
    wastafelWidthM,
  };
}
