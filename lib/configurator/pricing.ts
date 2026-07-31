import { grootteMeta } from "./defaults";
import type { BadkamerConfig, PriceBreakdown, PriceLine } from "./types";

/** Rotterdam 2026 marktdata — gebaseerd op lokale offertes / r/Offertes-bandbreedtes. */
const ROTTERDAM_OPSLAAG = 1.12;
const UURTARIEF = Math.round(62 * ROTTERDAM_OPSLAAG); // ~€69

const WASBAK: Record<string, number> = {
  "60cm-simpel": 280,
  "60cm-luxe": 720,
  "90cm-simpel": 480,
  "90cm-luxe": 1150,
  "120cm-simpel": 780,
  "120cm-luxe": 1850,
};

const VLOER_PER_M2: Record<string, number> = {
  standaard: 38,
  betonlook: 62,
  visgraat: 95,
};

const WAND_PER_M2 = 48;
const TEGELZETTER_PER_M2 = 55;

function withOpslag(amount: number): number {
  return Math.round(amount * ROTTERDAM_OPSLAAG);
}

export function calculateTotal(config: BadkamerConfig): PriceBreakdown {
  const m2 = grootteMeta[config.badkamerGrootte].m2;
  const { onderdelen } = config;
  const lines: PriceLine[] = [];

  const sloop = withOpslag(
    config.badkamerGrootte === "klein"
      ? 650
      : config.badkamerGrootte === "middel"
        ? 850
        : 1100,
  );
  lines.push({ id: "sloop", label: "Sloop & afvoer", amount: sloop });

  const wastafelKey = `${onderdelen.wastafel.breedte}-${onderdelen.wastafel.design}`;
  const wastafel = withOpslag(WASBAK[wastafelKey] ?? 480);
  lines.push({
    id: "wastafel",
    label: `Wastafel ${onderdelen.wastafel.breedte} (${onderdelen.wastafel.design})`,
    amount: wastafel,
  });

  const kraan = withOpslag(onderdelen.wastafel.inbouwKraan ? 320 : 145);
  lines.push({
    id: "kraan",
    label: onderdelen.wastafel.inbouwKraan
      ? "Inbouwkraan wastafel"
      : "Opbouwkraan wastafel",
    amount: kraan,
  });

  let doucheMat = 0;
  let douchekraan = 0;
  if (onderdelen.douche.aanwezig) {
    doucheMat = withOpslag(
      onderdelen.douche.type === "inloopdouche" ? 1450 : 980,
    );
    lines.push({
      id: "douche",
      label:
        onderdelen.douche.type === "inloopdouche"
          ? "Inloopdouche + glas"
          : "Douchecabine",
      amount: doucheMat,
    });

    if (onderdelen.douche.thermostaatkraan) {
      douchekraan = withOpslag(265);
      lines.push({
        id: "douchekraan",
        label: "Thermostaatkraan douche",
        amount: douchekraan,
      });
    }
  }

  let badMat = 0;
  if (onderdelen.bad.aanwezig) {
    badMat = withOpslag(onderdelen.bad.type === "vrijstaand" ? 1650 : 890);
    lines.push({
      id: "bad",
      label:
        onderdelen.bad.type === "vrijstaand" ? "Vrijstaand bad" : "Inbouw bad",
      amount: badMat,
    });
  }

  let wcMat = 0;
  if (onderdelen.wc.aanwezig) {
    wcMat = withOpslag(onderdelen.wc.type === "hangend" ? 620 : 310);
    lines.push({
      id: "wc",
      label:
        onderdelen.wc.type === "hangend"
          ? "Hangend toilet + inbouwreservoir"
          : "Staand toilet",
      amount: wcMat,
    });
  }

  const radMat = withOpslag(onderdelen.radiator.type === "design" ? 780 : 290);
  lines.push({
    id: "radiator",
    label:
      onderdelen.radiator.type === "design"
        ? "Design radiator"
        : "Standaard radiator",
    amount: radMat,
  });

  const vloerMat = withOpslag(
    VLOER_PER_M2[onderdelen.vloerTegels.type] * m2,
  );
  const wandM2 =
    onderdelen.wandTegels.hoogte === "plafond" ? m2 * 2.6 : m2 * 1.45;
  const wandMat = withOpslag(WAND_PER_M2 * wandM2);
  const tegelZetten = withOpslag(TEGELZETTER_PER_M2 * (m2 + wandM2));

  lines.push({
    id: "vloer",
    label: `Vloertegels ${onderdelen.vloerTegels.type} (${m2} m²)`,
    amount: vloerMat,
  });
  lines.push({
    id: "wand",
    label:
      onderdelen.wandTegels.hoogte === "plafond"
        ? "Wandtegels tot plafond"
        : "Wandtegels deels (splash)",
    amount: wandMat,
  });
  lines.push({
    id: "tegelzetten",
    label: "Tegelzetten (arbeid)",
    amount: tegelZetten,
  });

  let loodgieterBase = 780;
  if (onderdelen.douche.aanwezig) {
    loodgieterBase +=
      onderdelen.douche.type === "inloopdouche" ? 420 : 260;
  }
  if (onderdelen.bad.aanwezig) loodgieterBase += 380;
  if (onderdelen.wc.aanwezig) {
    loodgieterBase += onderdelen.wc.type === "hangend" ? 240 : 140;
  }
  if (onderdelen.wastafel.inbouwKraan) loodgieterBase += 180;
  const loodgieterswerk = withOpslag(loodgieterBase);
  lines.push({
    id: "loodgieter",
    label: "Loodgieterswerk & aansluitingen",
    amount: loodgieterswerk,
  });

  const basisUren =
    config.badkamerGrootte === "klein"
      ? 38
      : config.badkamerGrootte === "middel"
        ? 52
        : 68;

  let extraUren = 0;
  if (onderdelen.bad.aanwezig && onderdelen.douche.aanwezig) extraUren += 8;
  else if (onderdelen.bad.aanwezig) extraUren += 6;
  if (onderdelen.wastafel.design === "luxe") extraUren += 3;
  if (onderdelen.vloerTegels.type === "visgraat") extraUren += 5;
  if (onderdelen.wandTegels.hoogte === "plafond") extraUren += 4;
  if (!onderdelen.wc.aanwezig) extraUren -= 3;

  const uren = Math.max(28, basisUren + extraUren);
  const arbeid = uren * UURTARIEF;
  lines.push({
    id: "arbeid",
    label: `Montage & afwerking (${uren} uur × €${UURTARIEF})`,
    amount: arbeid,
  });

  const materialen =
    sloop +
    wastafel +
    kraan +
    doucheMat +
    douchekraan +
    badMat +
    wcMat +
    radMat;
  const tegelwerk = vloerMat + wandMat + tegelZetten;
  const subtotaal = materialen + tegelwerk + loodgieterswerk + arbeid;

  return {
    materialen,
    tegelwerk,
    loodgieterswerk,
    arbeid,
    subtotaal,
    min: Math.round(subtotaal * 0.88),
    max: Math.round(subtotaal * 1.15),
    lines,
    uren,
    uurtarief: UURTARIEF,
  };
}

export function formatEuro(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}
