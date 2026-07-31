"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { FileDown, Send } from "lucide-react";
import { useEffect } from "react";
import { formatEuro } from "@/lib/configurator/pricing";
import { useConfigurator } from "./ConfiguratorProvider";

function AnimatedEuro({ value }: { value: number }) {
  const spring = useSpring(value, { stiffness: 120, damping: 20 });
  const display = useTransform(spring, (v) => formatEuro(Math.round(v)));

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span>{display}</motion.span>;
}

export function PriceSidebar() {
  const { price, config } = useConfigurator();

  const rows = [
    { label: "Materialen", amount: price.materialen },
    { label: "Tegelwerk", amount: price.tegelwerk },
    { label: "Loodgieterswerk", amount: price.loodgieterswerk },
    {
      label: `Uurloon (${price.uren}u × €${price.uurtarief})`,
      amount: price.arbeid,
    },
  ];

  function buildSummary() {
    return [
      "RenovatieCheck — Badkamer specificatie",
      `Grootte: ${config.badkamerGrootte}`,
      `Wastafel: ${config.onderdelen.wastafel.breedte}, ${config.onderdelen.wastafel.design}, inbouwkraan: ${config.onderdelen.wastafel.inbouwKraan ? "ja" : "nee"}`,
      `Vloer: ${config.onderdelen.vloerTegels.type}`,
      `Wandtegels: ${config.onderdelen.wandTegels.hoogte}`,
      `Douche: ${config.onderdelen.douche.type}, thermostaat: ${config.onderdelen.douche.thermostaatkraan ? "ja" : "nee"}`,
      `Bad: ${config.onderdelen.bad.aanwezig ? config.onderdelen.bad.type : "geen"}`,
      `WC: ${config.onderdelen.wc.type}`,
      `Radiator: ${config.onderdelen.radiator.type}`,
      "",
      `Geschatte marktprijs: ${formatEuro(price.min)} - ${formatEuro(price.max)}`,
      `Indicatie subtotaal: ${formatEuro(price.subtotaal)}`,
      "Regio: Rotterdam · 2026",
    ].join("\n");
  }

  function handleExport() {
    const blob = new Blob([buildSummary()], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "renovatiecheck-badkamer-specificatie.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleOfferte() {
    const subject = encodeURIComponent(
      "Offerteaanvraag badkamer via RenovatieCheck",
    );
    const body = encodeURIComponent(buildSummary());
    window.location.href = `mailto:offerte@renovatiecheck.nl?subject=${subject}&body=${body}`;
  }

  return (
    <aside className="sticky top-4 rounded-2xl border border-[var(--rc-border)] bg-white p-5 shadow-[0_16px_40px_-28px_rgba(26,35,50,0.45)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--rc-muted)]">
        Prijsindicatie · Rotterdam
      </p>
      <p className="mt-2 text-sm text-[var(--rc-muted)]">Geschatte marktprijs</p>
      <p className="mt-1 font-[family-name:var(--font-display)] text-2xl tracking-tight text-[var(--rc-ink)] sm:text-[1.7rem]">
        <AnimatedEuro value={price.min} />
        <span className="mx-1.5 text-[var(--rc-muted)]">–</span>
        <AnimatedEuro value={price.max} />
      </p>

      <div className="mt-5 space-y-2.5 border-t border-[var(--rc-border)] pt-4">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between text-sm"
          >
            <span className="text-[var(--rc-muted)]">{row.label}</span>
            <span className="font-medium tabular-nums text-[var(--rc-ink)]">
              {formatEuro(row.amount)}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-dashed border-[var(--rc-border)] pt-3 text-sm">
          <span className="font-semibold text-[var(--rc-ink)]">Subtotaal</span>
          <span className="font-semibold tabular-nums text-[var(--rc-ink)]">
            {formatEuro(price.subtotaal)}
          </span>
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-[var(--rc-muted)]">
        Inclusief arbeid & materialen. Bandbreedte ±12% op basis van lokale
        offertes. Geen vervanging van een bouwkundige inspectie.
      </p>

      <div className="mt-5 grid gap-2">
        <button
          type="button"
          onClick={handleOfferte}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--rc-accent)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--rc-accent-hover)]"
        >
          <Send className="h-4 w-4" />
          Offerte aanvragen
        </button>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--rc-border)] bg-white px-4 text-sm font-medium text-[var(--rc-ink)] transition-colors hover:bg-[var(--rc-surface)]"
        >
          <FileDown className="h-4 w-4" />
          Specificatie exporteren
        </button>
      </div>
    </aside>
  );
}
