import type { ConfigOnderdeelKey } from "./types";

export const onderdeelLabels: Record<
  ConfigOnderdeelKey,
  { title: string; hint: string }
> = {
  wastafel: {
    title: "Wastafel",
    hint: "Breedte, design en kraan",
  },
  vloerTegels: {
    title: "Vloertegels",
    hint: "Uitstraling van de vloer",
  },
  wandTegels: {
    title: "Wandtegels",
    hint: "Tot waar tegelen we de wanden?",
  },
  douche: {
    title: "Douche",
    hint: "Inloop of cabine",
  },
  bad: {
    title: "Bad",
    hint: "Optioneel, vrijstaand of inbouw",
  },
  wc: {
    title: "Toilet",
    hint: "Staand of hangend",
  },
  radiator: {
    title: "Radiator",
    hint: "Standaard of design",
  },
};

export const onderdeelOrder: ConfigOnderdeelKey[] = [
  "wastafel",
  "vloerTegels",
  "wandTegels",
  "douche",
  "bad",
  "wc",
  "radiator",
];
