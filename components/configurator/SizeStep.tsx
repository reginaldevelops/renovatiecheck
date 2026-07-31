"use client";

import { motion } from "framer-motion";
import { ArrowRight, Maximize2 } from "lucide-react";
import { grootteMeta } from "@/lib/configurator/defaults";
import type { BadkamerGrootte } from "@/lib/configurator/types";
import { useConfigurator } from "./ConfiguratorProvider";

const sizes: BadkamerGrootte[] = ["klein", "middel", "groot"];

export function SizeStep() {
  const { config, setGrootte } = useConfigurator();

  return (
    <div className="flex h-full flex-col justify-center px-1 py-6">
      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--rc-border)] bg-white px-3 py-1 text-xs font-medium text-[var(--rc-muted)]">
          <Maximize2 className="h-3.5 w-3.5" />
          Stap 1 van 2
        </div>
        <h2 className="font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--rc-ink)] sm:text-4xl">
          Hoe groot is je badkamer?
        </h2>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--rc-muted)]">
          We schalen het 3D-ontwerp en de prijsindicatie mee op basis van
          lokale Rotterdamse marktdata (2026).
        </p>
      </div>

      <div className="grid gap-3">
        {sizes.map((size, index) => {
          const meta = grootteMeta[size];
          const selected = config.badkamerGrootte === size;
          return (
            <motion.button
              key={size}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06, duration: 0.35 }}
              onClick={() => setGrootte(size)}
              className={`group flex items-center justify-between rounded-2xl border px-5 py-4 text-left transition-all ${
                selected
                  ? "border-[var(--rc-accent)] bg-[var(--rc-accent-soft)] shadow-[0_10px_30px_-18px_rgba(31,138,112,0.55)]"
                  : "border-[var(--rc-border)] bg-white hover:border-[var(--rc-border-strong)] hover:bg-[var(--rc-surface)]"
              }`}
            >
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-semibold text-[var(--rc-ink)]">
                    {meta.label}
                  </span>
                  <span className="text-sm text-[var(--rc-muted)]">
                    {meta.range}
                  </span>
                </div>
                <p className="mt-1 text-sm text-[var(--rc-muted)]">
                  {meta.description}
                </p>
              </div>
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                  selected
                    ? "bg-[var(--rc-accent)] text-white"
                    : "bg-[var(--rc-surface)] text-[var(--rc-muted)] group-hover:bg-[var(--rc-ink)] group-hover:text-white"
                }`}
              >
                <ArrowRight className="h-4 w-4" />
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
