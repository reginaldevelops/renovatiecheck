import {
  allowedOpstellingen,
  allowedWastafelBreedtes,
} from "./layout";
import type { BadkamerConfig, NatteCelOpstelling } from "./types";

export function normalizeConfig(config: BadkamerConfig): BadkamerConfig {
  const allowed = allowedOpstellingen(config.badkamerGrootte);
  const opstelling: NatteCelOpstelling = allowed.includes(config.opstelling)
    ? config.opstelling
    : "douche";

  const doucheAanwezig = opstelling === "douche" || opstelling === "beide";
  const badAanwezig = opstelling === "bad" || opstelling === "beide";

  const breedtes = allowedWastafelBreedtes(config.badkamerGrootte, opstelling);
  const breedte = breedtes.includes(config.onderdelen.wastafel.breedte)
    ? config.onderdelen.wastafel.breedte
    : breedtes[breedtes.length - 1];

  return {
    ...config,
    opstelling,
    onderdelen: {
      ...config.onderdelen,
      wastafel: {
        ...config.onderdelen.wastafel,
        breedte,
      },
      douche: {
        ...config.onderdelen.douche,
        aanwezig: doucheAanwezig,
      },
      bad: {
        ...config.onderdelen.bad,
        aanwezig: badAanwezig,
      },
    },
  };
}
