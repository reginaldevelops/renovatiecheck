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
    <div className="flex h-[calc(100dvh-4rem)] min-h-0 w-full flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      {/* Main canvas — design program stage */}
      <section className="relative min-h-[62vh] flex-1 overflow-hidden lg:min-h-0">
        <BathroomScene />

        {step === "ontwerp" && (
          <button
            type="button"
            onClick={reset}
            className="absolute bottom-4 left-4 z-20 inline-flex items-center gap-2 rounded-xl border border-[var(--rc-border)] bg-white/90 px-3 py-2 text-xs font-medium text-[var(--rc-ink)] shadow-sm backdrop-blur hover:bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Opnieuw
          </button>
        )}
      </section>

      {/* Details sidebar */}
      <aside className="flex w-full shrink-0 flex-col border-t border-[var(--rc-border)] bg-white lg:w-[360px] lg:border-l lg:border-t-0 xl:w-[380px]">
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          <AnimatePresence mode="wait">
            {step === "grootte" ? (
              <motion.div
                key="grootte"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.22 }}
              >
                <SizeStep />
              </motion.div>
            ) : (
              <motion.div
                key="ontwerp"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.22 }}
              >
                <ConfigPanel />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="shrink-0 border-t border-[var(--rc-border)] bg-[var(--rc-surface)]/40 p-4 sm:p-5">
          <PriceSidebar />
        </div>
      </aside>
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
