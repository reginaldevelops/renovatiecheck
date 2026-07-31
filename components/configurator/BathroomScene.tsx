"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Focus, Maximize2, Minimize2 } from "lucide-react";
import dynamic from "next/dynamic";
import { grootteMeta } from "@/lib/configurator/defaults";
import { onderdeelLabels } from "@/lib/configurator/labels";
import { useConfigurator } from "./ConfiguratorProvider";

const BathroomCanvas = dynamic(() => import("./scene/BathroomCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#e8eef3]">
      <div className="text-center">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[var(--rc-border)] border-t-[var(--rc-accent)]" />
        <p className="text-sm text-[var(--rc-muted)]">3D-ontwerp laden…</p>
      </div>
    </div>
  ),
});

export function BathroomScene() {
  const {
    config,
    activeOnderdeel,
    cameraOverview,
    setCameraOverview,
    step,
  } = useConfigurator();

  const meta = grootteMeta[config.badkamerGrootte];
  const interactive = step === "ontwerp";
  const activeLabel = activeOnderdeel
    ? onderdeelLabels[activeOnderdeel].title
    : null;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#e8eef3]">
      <BathroomCanvas />

      <div className="pointer-events-none absolute left-4 top-4 z-20 flex flex-col gap-2 sm:left-5 sm:top-5">
        <div className="pointer-events-auto flex flex-col gap-1 rounded-xl border border-white/60 bg-white/80 px-3.5 py-2.5 shadow-sm backdrop-blur-md">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--rc-muted)]">
            Live 3D-ontwerp
          </span>
          <span className="text-sm font-medium text-[var(--rc-ink)]">
            {meta.label} · {meta.range}
          </span>
        </div>

        <AnimatePresence>
          {interactive && activeLabel && !cameraOverview && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="pointer-events-none inline-flex items-center gap-2 rounded-xl border border-[var(--rc-accent)]/30 bg-[var(--rc-accent-soft)] px-3 py-2 text-sm font-semibold text-[var(--rc-accent)] shadow-sm backdrop-blur-md"
            >
              <Focus className="h-3.5 w-3.5" />
              Focus: {activeLabel}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {interactive && activeOnderdeel && (
        <button
          type="button"
          onClick={() => setCameraOverview(!cameraOverview)}
          className="absolute right-4 top-4 z-20 inline-flex items-center gap-2 rounded-xl border border-white/60 bg-white/85 px-3 py-2 text-xs font-medium text-[var(--rc-ink)] shadow-sm backdrop-blur-md hover:bg-white sm:right-5 sm:top-5"
        >
          {cameraOverview ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
          {cameraOverview ? "Terug naar focus" : "Overzicht"}
        </button>
      )}

      <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 hidden -translate-x-1/2 rounded-full border border-white/50 bg-white/80 px-3.5 py-1.5 text-xs text-[var(--rc-muted)] shadow-sm backdrop-blur-md sm:block">
        {interactive
          ? "Klik een onderdeel · scroll om in/uit te zoomen"
          : "Kies eerst de badkamergrootte in de sidebar"}
      </p>
    </div>
  );
}
