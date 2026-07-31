"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bath,
  Droplets,
  Grid3x3,
  Layers,
  Maximize2,
  ShowerHead,
  Thermometer,
} from "lucide-react";
import type { ReactNode } from "react";
import { grootteMeta } from "@/lib/configurator/defaults";
import {
  allowedOpstellingen,
  allowedWastafelBreedtes,
  opstellingMeta,
} from "@/lib/configurator/layout";
import {
  onderdeelLabels,
  onderdeelOrder,
} from "@/lib/configurator/labels";
import type {
  BadkamerGrootte,
  ConfigOnderdeelKey,
  NatteCelOpstelling,
} from "@/lib/configurator/types";
import { useConfigurator } from "./ConfiguratorProvider";
import { OptionChip, ToggleRow } from "./OptionChip";

const icons: Record<ConfigOnderdeelKey, ReactNode> = {
  wastafel: <Droplets className="h-4 w-4" />,
  vloerTegels: <Grid3x3 className="h-4 w-4" />,
  wandTegels: <Layers className="h-4 w-4" />,
  douche: <ShowerHead className="h-4 w-4" />,
  bad: <Bath className="h-4 w-4" />,
  wc: <Maximize2 className="h-4 w-4 rotate-45" />,
  radiator: <Thermometer className="h-4 w-4" />,
};

const sizes: BadkamerGrootte[] = ["klein", "middel", "groot"];

function OnderdeelEditor({ onderdeel }: { onderdeel: ConfigOnderdeelKey }) {
  const { config, patchOnderdeel } = useConfigurator();
  const o = config.onderdelen;
  const breedtes = allowedWastafelBreedtes(
    config.badkamerGrootte,
    config.opstelling,
  );

  switch (onderdeel) {
    case "wastafel":
      return (
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--rc-muted)]">
              Lengte
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(["60cm", "90cm", "120cm"] as const).map((breedte) => {
                const allowed = breedtes.includes(breedte);
                return (
                  <OptionChip
                    key={breedte}
                    selected={o.wastafel.breedte === breedte}
                    disabled={!allowed}
                    onClick={() => patchOnderdeel("wastafel", { breedte })}
                    label={breedte}
                    description={allowed ? undefined : "Past niet"}
                  />
                );
              })}
            </div>
            {breedtes.length < 3 && (
              <p className="mt-2 text-[11px] text-[var(--rc-muted)]">
                Bij deze opstelling past max. {breedtes[breedtes.length - 1]}
                — anders overlapt de wastafel met de douche.
              </p>
            )}
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--rc-muted)]">
              Design
            </p>
            <div className="grid grid-cols-2 gap-2">
              <OptionChip
                selected={o.wastafel.design === "simpel"}
                onClick={() => patchOnderdeel("wastafel", { design: "simpel" })}
                label="Simpel"
                description="Strak meubel, basis"
              />
              <OptionChip
                selected={o.wastafel.design === "luxe"}
                onClick={() => patchOnderdeel("wastafel", { design: "luxe" })}
                label="Luxe"
                description="Premium afwerking"
              />
            </div>
          </div>
          <ToggleRow
            label="Inbouwkraan"
            checked={o.wastafel.inbouwKraan}
            onChange={(inbouwKraan) =>
              patchOnderdeel("wastafel", { inbouwKraan })
            }
          />
        </div>
      );
    case "vloerTegels":
      return (
        <div className="grid gap-2">
          <OptionChip
            selected={o.vloerTegels.type === "standaard"}
            onClick={() => patchOnderdeel("vloerTegels", { type: "standaard" })}
            label="Standaard"
            description="Klassieke keramische tegels"
          />
          <OptionChip
            selected={o.vloerTegels.type === "betonlook"}
            onClick={() => patchOnderdeel("vloerTegels", { type: "betonlook" })}
            label="Betonlook"
            description="Moderne, matte uitstraling"
          />
          <OptionChip
            selected={o.vloerTegels.type === "visgraat"}
            onClick={() => patchOnderdeel("vloerTegels", { type: "visgraat" })}
            label="Visgraat"
            description="Premium legpatroon"
          />
        </div>
      );
    case "wandTegels":
      return (
        <div className="grid gap-2">
          <OptionChip
            selected={o.wandTegels.hoogte === "deel"}
            onClick={() => patchOnderdeel("wandTegels", { hoogte: "deel" })}
            label="Deels"
            description="Tegels tot ~1,2 m (splashzone)"
          />
          <OptionChip
            selected={o.wandTegels.hoogte === "plafond"}
            onClick={() => patchOnderdeel("wandTegels", { hoogte: "plafond" })}
            label="Tot plafond"
            description="Volledige wandtegels"
          />
        </div>
      );
    case "douche":
      if (!o.douche.aanwezig) {
        return (
          <p className="text-sm text-[var(--rc-muted)]">
            Geen douche in deze opstelling. Kies hierboven “Alleen douche” of
            “Bad + douche”.
          </p>
        );
      }
      return (
        <div className="space-y-4">
          <div className="grid gap-2">
            <OptionChip
              selected={o.douche.type === "inloopdouche"}
              onClick={() =>
                patchOnderdeel("douche", { type: "inloopdouche" })
              }
              label="Inloopdouche"
              description="Open, ruimtelijk gevoel"
            />
            <OptionChip
              selected={o.douche.type === "cabine"}
              onClick={() => patchOnderdeel("douche", { type: "cabine" })}
              label="Cabine"
              description="Compacte douchecabine"
            />
          </div>
          <ToggleRow
            label="Thermostaatkraan"
            checked={o.douche.thermostaatkraan}
            onChange={(thermostaatkraan) =>
              patchOnderdeel("douche", { thermostaatkraan })
            }
          />
        </div>
      );
    case "bad":
      if (!o.bad.aanwezig) {
        return (
          <p className="text-sm text-[var(--rc-muted)]">
            Geen bad in deze opstelling. Kies “Alleen bad” of “Bad + douche”
            {config.badkamerGrootte === "klein" ? " (bad + douche kan niet in klein)" : ""}.
          </p>
        );
      }
      return (
        <div className="grid gap-2">
          <OptionChip
            selected={o.bad.type === "inbouw"}
            onClick={() => patchOnderdeel("bad", { type: "inbouw" })}
            label="Inbouw"
            description="Ingetimmerd bad"
          />
          <OptionChip
            selected={o.bad.type === "vrijstaand"}
            onClick={() => patchOnderdeel("bad", { type: "vrijstaand" })}
            label="Vrijstaand"
            description="Statement piece"
          />
        </div>
      );
    case "wc":
      return (
        <div className="space-y-4">
          <ToggleRow
            label="Toilet aanwezig"
            checked={o.wc.aanwezig}
            onChange={(aanwezig) => patchOnderdeel("wc", { aanwezig })}
          />
          {o.wc.aanwezig && (
            <div className="grid gap-2">
              <OptionChip
                selected={o.wc.type === "staand"}
                onClick={() => patchOnderdeel("wc", { type: "staand" })}
                label="Staand"
                description="Klassiek toilet"
              />
              <OptionChip
                selected={o.wc.type === "hangend"}
                onClick={() => patchOnderdeel("wc", { type: "hangend" })}
                label="Hangend"
                description="Inbouwreservoir, makkelijk schoon"
              />
            </div>
          )}
        </div>
      );
    case "radiator":
      return (
        <div className="grid gap-2">
          <OptionChip
            selected={o.radiator.type === "standaard"}
            onClick={() => patchOnderdeel("radiator", { type: "standaard" })}
            label="Standaard"
            description="Functionele paneelradiator"
          />
          <OptionChip
            selected={o.radiator.type === "design"}
            onClick={() => patchOnderdeel("radiator", { type: "design" })}
            label="Design"
            description="Verticale designradiator"
          />
        </div>
      );
    default:
      return null;
  }
}

export function ConfigPanel() {
  const {
    activeOnderdeel,
    setActiveOnderdeel,
    config,
    setGrootte,
    setOpstelling,
  } = useConfigurator();

  const opstellingen = allowedOpstellingen(config.badkamerGrootte);
  const visibleOnderdelen = onderdeelOrder.filter((key) => {
    if (key === "douche") return config.onderdelen.douche.aanwezig;
    if (key === "bad") return config.onderdelen.bad.aanwezig;
    return true;
  });

  return (
    <div className="flex flex-col">
      <div className="mb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--rc-muted)]">
          Stap 2 · Onderdelen
        </p>
        <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl tracking-tight text-[var(--rc-ink)]">
          Bewerk selectie
        </h2>
        <p className="mt-1.5 text-sm text-[var(--rc-muted)]">
          Klik in het ontwerp of kies hieronder.
        </p>
      </div>

      <div className="mb-4">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--rc-muted)]">
          Grootte
        </p>
        <div className="grid grid-cols-3 gap-1.5">
          {sizes.map((size) => {
            const selected = config.badkamerGrootte === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setGrootte(size)}
                className={`rounded-lg border px-2 py-2 text-center transition-colors ${
                  selected
                    ? "border-[var(--rc-accent)] bg-[var(--rc-accent-soft)] text-[var(--rc-ink)]"
                    : "border-[var(--rc-border)] bg-[var(--rc-surface)]/50 text-[var(--rc-muted)] hover:border-[var(--rc-border-strong)]"
                }`}
              >
                <span className="block text-xs font-semibold">
                  {grootteMeta[size].label}
                </span>
                <span className="block text-[10px] opacity-80">
                  {grootteMeta[size].range}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mb-4">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--rc-muted)]">
          Opstelling
        </p>
        <div className="grid gap-1.5">
          {opstellingen.map((opstelling: NatteCelOpstelling) => {
            const meta = opstellingMeta[opstelling];
            const selected = config.opstelling === opstelling;
            return (
              <button
                key={opstelling}
                type="button"
                onClick={() => setOpstelling(opstelling)}
                className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  selected
                    ? "border-[var(--rc-accent)] bg-[var(--rc-accent-soft)]"
                    : "border-[var(--rc-border)] bg-[var(--rc-surface)]/50 hover:border-[var(--rc-border-strong)]"
                }`}
              >
                <span className="block text-xs font-semibold text-[var(--rc-ink)]">
                  {meta.label}
                </span>
                <span className="block text-[11px] text-[var(--rc-muted)]">
                  {meta.description}
                </span>
              </button>
            );
          })}
        </div>
        {config.badkamerGrootte === "klein" && (
          <p className="mt-1.5 text-[11px] text-[var(--rc-muted)]">
            In een kleine badkamer past geen bad én douche tegelijk.
          </p>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {visibleOnderdelen.map((key) => {
          const active = activeOnderdeel === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveOnderdeel(key)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-colors ${
                active
                  ? "border-[var(--rc-accent)] bg-[var(--rc-accent)] text-white"
                  : "border-[var(--rc-border)] bg-[var(--rc-surface)]/60 text-[var(--rc-ink)] hover:border-[var(--rc-border-strong)]"
              }`}
            >
              {icons[key]}
              {onderdeelLabels[key].title}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--rc-border)] bg-[var(--rc-surface)]/40 p-3.5">
        <AnimatePresence mode="wait">
          {activeOnderdeel ? (
            <motion.div
              key={activeOnderdeel}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22 }}
            >
              <div className="mb-3 flex items-start gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--rc-accent-soft)] text-[var(--rc-accent)]">
                  {icons[activeOnderdeel]}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--rc-ink)]">
                    {onderdeelLabels[activeOnderdeel].title}
                  </h3>
                  <p className="text-xs text-[var(--rc-muted)]">
                    {onderdeelLabels[activeOnderdeel].hint}
                  </p>
                </div>
              </div>
              <OnderdeelEditor onderdeel={activeOnderdeel} />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex min-h-[120px] flex-col items-center justify-center py-6 text-center"
            >
              <p className="text-sm font-medium text-[var(--rc-ink)]">
                Selecteer een onderdeel
              </p>
              <p className="mt-1 max-w-[200px] text-xs text-[var(--rc-muted)]">
                Tip: klik in het 3D-model of kies een categorie hierboven.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
