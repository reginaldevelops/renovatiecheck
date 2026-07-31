"use client";

import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import { BathroomScene } from "./BathroomScene";
import { ConfigPanel } from "./ConfigPanel";
import { ConfiguratorProvider, useConfigurator } from "./ConfiguratorProvider";
import { PriceSidebar } from "./PriceSidebar";
import { SizeStep } from "./SizeStep";

function ConfiguratorInner() {
  const { step, reset } = useConfigurator();

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--rc-accent)]">
            Badkamer ontwerper
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--rc-ink)] sm:text-5xl">
            RenovatieCheck
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[var(--rc-muted)]">
            Ontwerp je badkamer visueel en zie direct een realistische
            prijsindicatie voor Rotterdam.
          </p>
        </div>
        {step === "ontwerp" && (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--rc-border)] bg-white px-3.5 py-2 text-sm font-medium text-[var(--rc-ink)] hover:bg-[var(--rc-surface)]"
          >
            <RotateCcw className="h-4 w-4" />
            Opnieuw beginnen
          </button>
        )}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.9fr)_280px]">
        <div className="min-h-[480px] lg:sticky lg:top-4 lg:self-start">
          <BathroomScene />
        </div>

        <div className="min-h-[420px] rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)]/70 p-5 sm:p-6">
          <AnimatePresence mode="wait">
            {step === "grootte" ? (
              <motion.div
                key="grootte"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.28 }}
              >
                <SizeStep />
              </motion.div>
            ) : (
              <motion.div
                key="ontwerp"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.28 }}
              >
                <ConfigPanel />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="lg:sticky lg:top-4">
          <PriceSidebar />
        </div>
      </div>
    </div>
  );
}

export function ConfiguratorApp() {
  return (
    <ConfiguratorProvider>
      <ConfiguratorInner />
    </ConfiguratorProvider>
  );
}
