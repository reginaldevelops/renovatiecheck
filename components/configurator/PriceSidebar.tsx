"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { FileDown, Send } from "lucide-react";
import { useEffect, useState } from "react";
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

interface MarketBand {
  min: number;
  max: number;
  median: number;
  n: number;
  source: string;
}

export function PriceSidebar() {
  const { price, config } = useConfigurator();
  const [market, setMarket] = useState<MarketBand | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/offertes/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.badkamer) setMarket(data.badkamer);
      })
      .catch(() => {
        /* offline / empty db */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rows = [
    { label: "Materialen", amount: price.materialen },
    { label: "Tegelwerk", amount: price.tegelwerk },
    { label: "Loodgieter", amount: price.loodgieterswerk },
    {
      label: `Uurloon (${price.uren}u)`,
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
      `Opstelling: ${config.opstelling}`,
      `Douche: ${config.onderdelen.douche.aanwezig ? `${config.onderdelen.douche.type}, thermostaat: ${config.onderdelen.douche.thermostaatkraan ? "ja" : "nee"}` : "geen"}`,
      `Bad: ${config.onderdelen.bad.aanwezig ? config.onderdelen.bad.type : "geen"}`,
      `WC: ${config.onderdelen.wc.aanwezig ? config.onderdelen.wc.type : "geen"}`,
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
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--rc-muted)]">
        Prijs · Rotterdam
      </p>
      <p className="mt-1.5 font-[family-name:var(--font-display)] text-[1.35rem] leading-tight tracking-tight text-[var(--rc-ink)]">
        <AnimatedEuro value={price.min} />
        <span className="mx-1 text-[var(--rc-muted)]">–</span>
        <AnimatedEuro value={price.max} />
      </p>

      <div className="mt-3 space-y-1.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between text-xs"
          >
            <span className="text-[var(--rc-muted)]">{row.label}</span>
            <span className="font-medium tabular-nums text-[var(--rc-ink)]">
              {formatEuro(row.amount)}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-dashed border-[var(--rc-border)] pt-2 text-xs">
          <span className="font-semibold text-[var(--rc-ink)]">Subtotaal</span>
          <span className="font-semibold tabular-nums text-[var(--rc-ink)]">
            {formatEuro(price.subtotaal)}
          </span>
        </div>
      </div>

      {market && (
        <div className="mt-3 rounded-lg border border-[var(--rc-border)] bg-white/70 px-3 py-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--rc-muted)]">
            Marktband r/Offertes
          </p>
          <p className="mt-0.5 text-xs font-medium tabular-nums text-[var(--rc-ink)]">
            {formatEuro(market.min)} – {formatEuro(market.max)}
          </p>
          <p className="mt-0.5 text-[10px] text-[var(--rc-muted)]">
            mediaan {formatEuro(market.median)} · n={market.n}
          </p>
        </div>
      )}

      <div className="mt-4 grid gap-2">
        <button
          type="button"
          onClick={handleOfferte}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--rc-accent)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--rc-accent-hover)]"
        >
          <Send className="h-3.5 w-3.5" />
          Offerte aanvragen
        </button>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--rc-border)] bg-white px-4 text-sm font-medium text-[var(--rc-ink)] transition-colors hover:bg-white/80"
        >
          <FileDown className="h-3.5 w-3.5" />
          Exporteer specificatie
        </button>
      </div>
    </div>
  );
}
