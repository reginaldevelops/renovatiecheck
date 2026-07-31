import type { OffertesDb } from "./db";
import type { OfferteCategory } from "./parse";

export interface CategoryStats {
  category: OfferteCategory | string;
  n: number;
  min: number;
  p25: number;
  median: number;
  p75: number;
  max: number;
  mean: number;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  const w = idx - lo;
  return Math.round(sorted[lo] * (1 - w) + sorted[hi] * w);
}

export function getCategoryStats(
  db: OffertesDb,
  category: OfferteCategory,
  opts?: { minConfidence?: number; region?: string },
): CategoryStats | null {
  const minConfidence = opts?.minConfidence ?? 0.45;
  const rows = db
    .prepare(
      `
      SELECT amount_eur
      FROM price_observations
      WHERE category = ?
        AND confidence >= ?
        ${opts?.region ? "AND region = ?" : ""}
      ORDER BY amount_eur ASC
    `,
    )
    .all(
      ...(opts?.region
        ? [category, minConfidence, opts.region]
        : [category, minConfidence]),
    ) as Array<{ amount_eur: number }>;

  if (rows.length === 0) return null;
  const amounts = rows.map((r) => r.amount_eur);
  const sum = amounts.reduce((a, b) => a + b, 0);

  return {
    category,
    n: amounts.length,
    min: amounts[0],
    p25: percentile(amounts, 0.25),
    median: percentile(amounts, 0.5),
    p75: percentile(amounts, 0.75),
    max: amounts[amounts.length - 1],
    mean: Math.round(sum / amounts.length),
  };
}

export function listCategoryStats(db: OffertesDb): CategoryStats[] {
  const categories = db
    .prepare(
      `SELECT DISTINCT category FROM price_observations ORDER BY category`,
    )
    .all() as Array<{ category: string }>;

  return categories
    .map((c) => getCategoryStats(db, c.category as OfferteCategory))
    .filter((s): s is CategoryStats => Boolean(s));
}

export function getBadkamerMarketBand(db: OffertesDb): {
  min: number;
  max: number;
  median: number;
  n: number;
  source: string;
} | null {
  // Prefer full-renovation totals, not single line-items from offerte breakdowns.
  const rows = db
    .prepare(
      `
      SELECT amount_eur
      FROM price_observations
      WHERE category = 'badkamer'
        AND confidence >= 0.55
        AND amount_eur BETWEEN 5000 AND 40000
      ORDER BY amount_eur ASC
    `,
    )
    .all() as Array<{ amount_eur: number }>;

  if (rows.length < 3) return null;
  const amounts = rows.map((r) => r.amount_eur);
  const idx = (p: number) => {
    const i = (amounts.length - 1) * p;
    const lo = Math.floor(i);
    const hi = Math.ceil(i);
    if (lo === hi) return amounts[lo];
    const w = i - lo;
    return Math.round(amounts[lo] * (1 - w) + amounts[hi] * w);
  };

  return {
    min: idx(0.25),
    max: idx(0.75),
    median: idx(0.5),
    n: amounts.length,
    source: "r/Offertes (geaggregeerd)",
  };
}
