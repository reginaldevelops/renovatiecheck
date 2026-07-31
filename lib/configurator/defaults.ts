import type { BadkamerConfig } from "./types";
import { normalizeConfig } from "./normalize";

export const defaultConfig: BadkamerConfig = normalizeConfig({
  badkamerGrootte: "middel",
  opstelling: "douche",
  onderdelen: {
    wastafel: {
      breedte: "90cm",
      design: "simpel",
      inbouwKraan: false,
    },
    vloerTegels: {
      type: "standaard",
    },
    wandTegels: {
      hoogte: "deel",
    },
    douche: {
      aanwezig: true,
      type: "inloopdouche",
      thermostaatkraan: true,
    },
    bad: {
      aanwezig: false,
      type: "inbouw",
    },
    wc: {
      aanwezig: true,
      type: "hangend",
    },
    radiator: {
      type: "standaard",
    },
  },
});

export const grootteMeta = {
  klein: {
    label: "Klein",
    range: "< 5 m²",
    description: "Compacte badkamer of douchecel",
    m2: 4,
  },
  middel: {
    label: "Middel",
    range: "5 – 9 m²",
    description: "Meest voorkomende rotterdamse badkamer",
    m2: 7,
  },
  groot: {
    label: "Groot",
    range: "> 9 m²",
    description: "Ruime badkamer met meer sanitair",
    m2: 11,
  },
} as const;
