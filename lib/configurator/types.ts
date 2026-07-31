export type BadkamerGrootte = "klein" | "middel" | "groot";

export type WastafelBreedte = "60cm" | "90cm" | "120cm";
export type WastafelDesign = "simpel" | "luxe";
export type VloerTegelType = "standaard" | "betonlook" | "visgraat";
export type WandTegelHoogte = "deel" | "plafond";
export type DoucheType = "inloopdouche" | "cabine";
export type BadType = "vrijstaand" | "inbouw";
export type WcType = "staand" | "hangend";
export type RadiatorType = "standaard" | "design";

export type ConfigOnderdeelKey =
  | "wastafel"
  | "vloerTegels"
  | "wandTegels"
  | "douche"
  | "bad"
  | "wc"
  | "radiator";

export interface WastafelConfig {
  breedte: WastafelBreedte;
  design: WastafelDesign;
  inbouwKraan: boolean;
}

export interface VloerTegelsConfig {
  type: VloerTegelType;
}

export interface WandTegelsConfig {
  hoogte: WandTegelHoogte;
}

export interface DoucheConfig {
  type: DoucheType;
  thermostaatkraan: boolean;
}

export interface BadConfig {
  aanwezig: boolean;
  type: BadType;
}

export interface WcConfig {
  type: WcType;
}

export interface RadiatorConfig {
  type: RadiatorType;
}

export interface OnderdelenConfig {
  wastafel: WastafelConfig;
  vloerTegels: VloerTegelsConfig;
  wandTegels: WandTegelsConfig;
  douche: DoucheConfig;
  bad: BadConfig;
  wc: WcConfig;
  radiator: RadiatorConfig;
}

export interface BadkamerConfig {
  badkamerGrootte: BadkamerGrootte;
  onderdelen: OnderdelenConfig;
}

export interface PriceLine {
  id: string;
  label: string;
  amount: number;
}

export interface PriceBreakdown {
  materialen: number;
  tegelwerk: number;
  loodgieterswerk: number;
  arbeid: number;
  subtotaal: number;
  min: number;
  max: number;
  lines: PriceLine[];
  uren: number;
  uurtarief: number;
}
