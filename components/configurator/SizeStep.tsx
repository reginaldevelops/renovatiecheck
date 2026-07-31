"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { grootteMeta } from "@/lib/configurator/defaults";
import type { BadkamerGrootte } from "@/lib/configurator/types";
import { useConfigurator } from "./ConfiguratorProvider";

const sizes: BadkamerGrootte[] = ["klein", "middel", "groot"];

export function SizeStep() {
  const { config, setGrootte } = useConfigurator();

  return (
    <div className="flex flex-col">
      <div className="mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--rc-muted)]">
          Stap 1 · Grootte
        </p>
        <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl tracking-tight text-[var(--rc-ink)]">
          Hoe groot is je badkamer?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--rc-muted)]">
          Het live ontwerp en de prijsindicatie schalen mee.
        </p>
      </div>

      <div className="grid gap-2.5">
        {sizes.map((size, index) => {
          const meta = grootteMeta[size];
          const selected = config.badkamerGrootte === size;
          return (
            <motion.button
              key={size}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.3 }}
              onClick={() => setGrootte(size)}
              className={`group flex items-center justify-between rounded-xl border px-3.5 py-3.5 text-left transition-all ${
                selected
                  ? "border-[var(--rc-accent)] bg-[var(--rc-accent-soft)]"
                  : "border-[var(--rc-border)] bg-[var(--rc-surface)]/50 hover:border-[var(--rc-border-strong)] hover:bg-[var(--rc-surface)]"
              }`}
            >
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-[15px] font-semibold text-[var(--rc-ink)]">
                    {meta.label}
                  </span>
                  <span className="text-xs text-[var(--rc-muted)]">
                    {meta.range}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--rc-muted)]">
                  {meta.description}
                </p>
              </div>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                  selected
                    ? "bg-[var(--rc-accent)] text-white"
                    : "bg-white text-[var(--rc-muted)] group-hover:bg-[var(--rc-ink)] group-hover:text-white"
                }`}
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
