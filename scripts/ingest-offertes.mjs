#!/usr/bin/env node
/**
 * Ingest r/Offertes market quotes via Arctic Shift archive API into SQLite.
 *
 * Usage:
 *   node --experimental-sqlite scripts/ingest-offertes.mjs
 *   node --experimental-sqlite scripts/ingest-offertes.mjs --pages=8 --comments=40
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const dbPath = process.env.OFFERTES_DB_PATH || path.join(root, "data/offertes.sqlite");
const schemaPath = path.join(root, "lib/offertes/schema.sql");

const BASE = "https://arctic-shift.photon-reddit.com/api";
const UA =
  "RenovatieCheckBot/0.1 (+https://github.com/reginaldevelops/renovatiecheck; offerte research)";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v = "true"] = a.replace(/^--/, "").split("=");
    return [k, v];
  }),
);
const PAGES = Number(args.pages || 6);
const COMMENT_LIMIT_POSTS = Number(args.comments || 45);

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function getJson(url) {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

function classifyCategory(text) {
  const rules = [
    ["badkamer", [/\bbadkamer\b/i, /\binloopdouche\b/i, /\bdouchecabine\b/i, /\bsanitair\b/i]],
    ["toilet", [/\btoilet\b/i, /\bwc\b/i, /\btoiletrenov/i]],
    ["keuken", [/\bkeuken\b/i]],
    ["dak", [/\bdak\b/i, /\bdakkapel\b/i, /\bdakrenov/i]],
    ["schilder", [/\bschilder\b/i, /\blakwerk\b/i]],
    ["vloer", [/\bvloer\b/i, /\btegelzetten\b/i, /\bpvc\b/i, /\begaline\b/i]],
    ["installatie", [/\bairco\b/i, /\bwarmtepomp\b/i, /\bzonnepanelen\b/i, /\belektricien\b/i]],
    ["verbouwing", [/\brenovatie\b/i, /\bverbouwing\b/i, /\btotaalrenov/i]],
  ];
  for (const [cat, patterns] of rules) {
    if (patterns.some((p) => p.test(text))) return cat;
  }
  return "overig";
}

function extractRegion(text) {
  const regions = [
    ["Rotterdam", /\brotterdam\b/i],
    ["Amsterdam", /\bamsterdam\b/i],
    ["Utrecht", /\butrecht\b/i],
    ["Den Haag", /\bden haag\b|\bdenhaag\b/i],
    ["Arnhem", /\barnhem\b/i],
    ["Noord-Holland", /\bnoord[- ]?holland\b/i],
    ["Zuid-Holland", /\bzuid[- ]?holland\b/i],
  ];
  for (const [name, re] of regions) if (re.test(text)) return name;
  return null;
}

function extractM2(text) {
  const m = text.match(/(\d{1,2}(?:[.,]\d+)?)\s*(?:m²|m2|m\^2|sqm)/i);
  if (!m) return null;
  const v = Number(m[1].replace(",", "."));
  return v > 0 && v <= 300 ? v : null;
}

function toEuros(intPart, decimalPart) {
  const normalized = intPart.replace(/[.\s]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  let value = Number(normalized);
  if (decimalPart && decimalPart.length === 2) value += Number(decimalPart) / 100;
  return Math.round(value);
}

function parseEuroAmounts(text) {
  const amounts = new Set();
  for (const match of text.matchAll(/€\s*(\d{1,3}(?:[.\s]\d{3})*|\d+)(?:[.,](\d{2}))?/g)) {
    const value = toEuros(match[1], match[2]);
    if (value && value >= 500 && value <= 150000) amounts.add(value);
  }
  for (const match of text.matchAll(/\b(\d{1,3}(?:[.\s]\d{3})+|\d{4,6})\s*(?:euro|eur)\b/gi)) {
    const value = toEuros(match[1]);
    if (value && value >= 500 && value <= 150000) amounts.add(value);
  }
  for (const match of text.matchAll(/\b(\d{1,2})[.,](\d{3})\b/g)) {
    const value = Number(match[1]) * 1000 + Number(match[2]);
    if (value >= 2500 && value <= 150000) amounts.add(value);
  }
  return [...amounts];
}

function nearKeyword(text, category) {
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

function confidence(category, amount, near, m2) {
  let score = 0.35;
  if (near) score += 0.25;
  if (category === "badkamer") {
    if (amount >= 4000 && amount <= 35000) score += 0.25;
    if (m2 && m2 >= 2 && m2 <= 15) score += 0.1;
  } else if (category === "toilet") {
    if (amount >= 800 && amount <= 12000) score += 0.25;
  } else score += 0.1;
  return Math.min(0.95, score);
}

function isBathroomRelated(text) {
  return /\b(badkamer|douche|toilet|sanitair|inloopdouche|wc)\b/i.test(text);
}

async function fetchPosts(pages) {
  const byId = new Map();
  let before;
  for (let page = 0; page < pages; page++) {
    const params = new URLSearchParams({
      subreddit: "Offertes",
      limit: "100",
      sort: "desc",
      sort_type: "created_utc",
    });
    if (before) params.set("before", String(before));
    const data = await getJson(`${BASE}/posts/search?${params}`);
    const posts = data.data || [];
    console.log(`page ${page + 1}: ${posts.length} posts`);
    if (!posts.length) break;
    let oldest = Infinity;
    for (const p of posts) {
      byId.set(p.id, p);
      if (p.created_utc < oldest) oldest = p.created_utc;
    }
    before = oldest;
    await sleep(350);
  }
  return [...byId.values()];
}

async function fetchComments(postId) {
  const params = new URLSearchParams({
    link_id: `t3_${postId}`,
    limit: "100",
  });
  const data = await getJson(`${BASE}/comments/search?${params}`);
  return data.data || [];
}

function openDb() {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(fs.readFileSync(schemaPath, "utf8"));
  return db;
}

function upsertObservation(db, obs) {
  // idempotent-ish: delete similar row then insert
  db.prepare(
    `DELETE FROM price_observations
     WHERE post_id = ? AND IFNULL(comment_id, '') = IFNULL(?, '') AND amount_eur = ? AND source = ?`,
  ).run(obs.post_id, obs.comment_id, obs.amount_eur, obs.source);

  db.prepare(
    `INSERT INTO price_observations
      (post_id, comment_id, source, category, amount_eur, m2, region, context, confidence, created_utc)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    obs.post_id,
    obs.comment_id,
    obs.source,
    obs.category,
    obs.amount_eur,
    obs.m2,
    obs.region,
    obs.context,
    obs.confidence,
    obs.created_utc,
  );
}

async function main() {
  console.log(`DB: ${dbPath}`);
  const db = openDb();
  const startedAt = new Date().toISOString();
  const run = db.prepare(
    `INSERT INTO ingest_runs (started_at, notes) VALUES (?, ?)`,
  );
  const runInfo = run.run(startedAt, `pages=${PAGES}; comments=${COMMENT_LIMIT_POSTS}`);
  const runId = Number(runInfo.lastInsertRowid);

  const posts = await fetchPosts(PAGES);
  console.log(`fetched posts: ${posts.length}`);

  const upsertPost = db.prepare(`
    INSERT INTO posts (id, title, selftext, author, created_utc, permalink, num_comments, score, category, region, m2, fetched_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title=excluded.title,
      selftext=excluded.selftext,
      author=excluded.author,
      created_utc=excluded.created_utc,
      permalink=excluded.permalink,
      num_comments=excluded.num_comments,
      score=excluded.score,
      category=excluded.category,
      region=excluded.region,
      m2=excluded.m2,
      fetched_at=excluded.fetched_at
  `);

  const upsertComment = db.prepare(`
    INSERT INTO comments (id, post_id, parent_id, author, body, created_utc, score, fetched_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      body=excluded.body,
      score=excluded.score,
      fetched_at=excluded.fetched_at
  `);

  const now = new Date().toISOString();
  let postsUpserted = 0;
  let commentsUpserted = 0;
  let observations = 0;

  for (const p of posts) {
    const blob = `${p.title || ""}\n${p.selftext || ""}`;
    const category = classifyCategory(blob);
    const region = extractRegion(blob);
    const m2 = extractM2(blob);
    upsertPost.run(
      p.id,
      p.title || "(zonder titel)",
      p.selftext || "",
      p.author || null,
      p.created_utc || 0,
      p.permalink || `/r/Offertes/comments/${p.id}/`,
      p.num_comments || 0,
      p.score || 0,
      category,
      region,
      m2,
      now,
    );
    postsUpserted++;

    for (const amount of parseEuroAmounts(blob)) {
      const near = nearKeyword(blob, category);
      upsertObservation(db, {
        post_id: p.id,
        comment_id: null,
        source: "post",
        category,
        amount_eur: amount,
        m2,
        region,
        context: (p.title || "").slice(0, 180),
        confidence: confidence(category, amount, near, m2),
        created_utc: p.created_utc || null,
      });
      observations++;
    }
  }

  const bathroomPosts = posts
    .filter((p) => isBathroomRelated(`${p.title || ""} ${p.selftext || ""}`))
    .sort((a, b) => (b.num_comments || 0) - (a.num_comments || 0))
    .slice(0, COMMENT_LIMIT_POSTS);

  console.log(`fetching comments for ${bathroomPosts.length} bathroom-related posts…`);

  for (const p of bathroomPosts) {
    try {
      const comments = await fetchComments(p.id);
      const postCategory = classifyCategory(`${p.title || ""}\n${p.selftext || ""}`);
      const postRegion = extractRegion(`${p.title || ""}\n${p.selftext || ""}`);
      const postM2 = extractM2(`${p.title || ""}\n${p.selftext || ""}`);

      for (const c of comments) {
        upsertComment.run(
          c.id,
          p.id,
          c.parent_id || null,
          c.author || null,
          c.body || "",
          c.created_utc || null,
          c.score || 0,
          now,
        );
        commentsUpserted++;

        const body = c.body || "";
        const category = classifyCategory(`${p.title || ""}\n${body}`) || postCategory;
        for (const amount of parseEuroAmounts(body)) {
          const near = nearKeyword(`${p.title || ""} ${body}`, category);
          upsertObservation(db, {
            post_id: p.id,
            comment_id: c.id,
            source: "comment",
            category,
            amount_eur: amount,
            m2: extractM2(body) ?? postM2,
            region: extractRegion(body) ?? postRegion,
            context: body.slice(0, 180),
            confidence: confidence(category, amount, near, extractM2(body) ?? postM2),
            created_utc: c.created_utc || null,
          });
          observations++;
        }
      }
      console.log(`  ${p.id}: ${comments.length} comments · ${(p.title || "").slice(0, 60)}`);
    } catch (err) {
      console.warn(`  ${p.id}: ${err.message}`);
    }
    await sleep(450);
  }

  db.prepare(
    `UPDATE ingest_runs
     SET finished_at = ?, posts_upserted = ?, comments_upserted = ?, observations_upserted = ?
     WHERE id = ?`,
  ).run(new Date().toISOString(), postsUpserted, commentsUpserted, observations, runId);

  // print aggregates
  const stats = db
    .prepare(
      `SELECT category, COUNT(*) n,
              MIN(amount_eur) min_eur,
              CAST(AVG(amount_eur) AS INTEGER) mean_eur,
              MAX(amount_eur) max_eur
       FROM price_observations
       WHERE confidence >= 0.45
       GROUP BY category
       ORDER BY n DESC`,
    )
    .all();

  console.log("\nAggregates (confidence ≥ 0.45):");
  console.table(stats);

  const bath = db
    .prepare(
      `SELECT amount_eur FROM price_observations
       WHERE category = 'badkamer' AND confidence >= 0.5
       ORDER BY amount_eur`,
    )
    .all()
    .map((r) => r.amount_eur);

  if (bath.length) {
    const pct = (p) => {
      const idx = (bath.length - 1) * p;
      const lo = Math.floor(idx);
      const hi = Math.ceil(idx);
      if (lo === hi) return bath[lo];
      const w = idx - lo;
      return Math.round(bath[lo] * (1 - w) + bath[hi] * w);
    };
    console.log("\nBadkamer band:");
    console.log({
      n: bath.length,
      p25: pct(0.25),
      median: pct(0.5),
      p75: pct(0.75),
    });
  }

  console.log(`\nDone. posts=${postsUpserted} comments=${commentsUpserted} observations=${observations}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
