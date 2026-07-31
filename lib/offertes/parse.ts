export type OfferteCategory =
  | "badkamer"
  | "toilet"
  | "keuken"
  | "dak"
  | "schilder"
  | "vloer"
  | "installatie"
  | "verbouwing"
  | "overig";

const CATEGORY_RULES: Array<{ category: OfferteCategory; patterns: RegExp[] }> =
  [
    {
      category: "badkamer",
      patterns: [
        /\bbadkamer\b/i,
        /\binloopdouche\b/i,
        /\bdouchecabine\b/i,
        /\bsanitair\b/i,
      ],
    },
    {
      category: "toilet",
      patterns: [/\btoilet\b/i, /\bwc\b/i, /\btoiletrenov/i],
    },
    { category: "keuken", patterns: [/\bkeuken\b/i] },
    {
      category: "dak",
      patterns: [/\bdak\b/i, /\bdakkapel\b/i, /\bdakrenov/i],
    },
    {
      category: "schilder",
      patterns: [/\bschilder\b/i, /\blakwerk\b/i],
    },
    {
      category: "vloer",
      patterns: [/\bvloer\b/i, /\btegelzetten\b/i, /\bpvc\b/i, /\begaline\b/i],
    },
    {
      category: "installatie",
      patterns: [
        /\bairco\b/i,
        /\bwarmtepomp\b/i,
        /\bzonnepanelen\b/i,
        /\belektricien\b/i,
        /\bmeterkast\b/i,
        /\bwallbox\b/i,
      ],
    },
    {
      category: "verbouwing",
      patterns: [/\brenovatie\b/i, /\bverbouwing\b/i, /\btotaalrenov/i],
    },
  ];

export function classifyCategory(text: string): OfferteCategory {
  for (const rule of CATEGORY_RULES) {
    if (rule.patterns.some((p) => p.test(text))) return rule.category;
  }
  return "overig";
}

const REGION_PATTERNS: Array<{ region: string; pattern: RegExp }> = [
  { region: "Rotterdam", pattern: /\brotterdam\b/i },
  { region: "Amsterdam", pattern: /\bamsterdam\b/i },
  { region: "Utrecht", pattern: /\butrecht\b/i },
  {
    region: "Den Haag",
    pattern: /\bden haag\b|\bdenhaag\b|\b's-gravenhage\b/i,
  },
  { region: "Eindhoven", pattern: /\beindhoven\b/i },
  { region: "Arnhem", pattern: /\barnhem\b/i },
  { region: "Noord-Holland", pattern: /\bnoord[- ]?holland\b/i },
  { region: "Zuid-Holland", pattern: /\bzuid[- ]?holland\b/i },
  { region: "Brabant", pattern: /\bbrabant\b|\bnoord[- ]?brabant\b/i },
];

export function extractRegion(text: string): string | null {
  for (const r of REGION_PATTERNS) {
    if (r.pattern.test(text)) return r.region;
  }
  return null;
}

export function extractM2(text: string): number | null {
  const match = text.match(
    /(\d{1,2}(?:[.,]\d+)?)\s*(?:m²|m2|m\^2|vierkante meter|sqm)/i,
  );
  if (!match) return null;
  const value = Number(match[1].replace(",", "."));
  if (!Number.isFinite(value) || value <= 0 || value > 300) return null;
  return value;
}

function toEuros(intPart: string, decimalPart?: string): number | null {
  const normalized = intPart.replace(/[.\s]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  let value = Number(normalized);
  if (decimalPart && decimalPart.length === 2) {
    value += Number(decimalPart) / 100;
  }
  if (!Number.isFinite(value)) return null;
  return Math.round(value);
}

/** Parse Dutch/EU euro amounts into integer euros. */
export function parseEuroAmounts(text: string): number[] {
  const amounts = new Set<number>();

  for (const match of text.matchAll(
    /€\s*(\d{1,3}(?:[.\s]\d{3})*|\d+)(?:[.,](\d{2}))?/g,
  )) {
    const value = toEuros(match[1], match[2]);
    if (value && value >= 500 && value <= 150000) amounts.add(value);
  }

  for (const match of text.matchAll(
    /\b(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})\s*(?:euro|eur)\b/gi,
  )) {
    const value = toEuros(match[1]);
    if (value && value >= 500 && value <= 150000) amounts.add(value);
  }

  // Shorthand like 12.500 or 12,500 without currency symbol
  for (const match of text.matchAll(/\b(\d{1,2})[.,](\d{3})\b/g)) {
    const value = Number(match[1]) * 1000 + Number(match[2]);
    if (value >= 2500 && value <= 150000) amounts.add(value);
  }

  return [...amounts];
}

export function confidenceForObservation(opts: {
  category: OfferteCategory;
  amount: number;
  nearKeyword: boolean;
  m2: number | null;
}): number {
  let score = 0.35;
  if (opts.nearKeyword) score += 0.25;
  if (opts.category === "badkamer") {
    if (opts.amount >= 4000 && opts.amount <= 35000) score += 0.25;
    if (opts.m2 && opts.m2 >= 2 && opts.m2 <= 15) score += 0.1;
  } else if (opts.category === "toilet") {
    if (opts.amount >= 800 && opts.amount <= 12000) score += 0.25;
  } else {
    score += 0.1;
  }
  return Math.min(0.95, score);
}

export function amountNearCategoryKeyword(
  text: string,
  category: OfferteCategory,
): boolean {
  const keywords =
    category === "badkamer"
      ? ["badkamer", "douche", "sanitair", "inloop"]
      : category === "toilet"
        ? ["toilet", "wc"]
        : [category];

  const compact = text.toLowerCase().replace(/\s+/g, " ");
  return keywords.some((kw) => {
    const idx = compact.indexOf(kw);
    if (idx === -1) return false;
    const window = compact.slice(Math.max(0, idx - 90), idx + kw.length + 90);
    return /€|\beuro\b|\beur\b|\b\d{1,2}[.,]\d{3}\b/.test(window);
  });
}
