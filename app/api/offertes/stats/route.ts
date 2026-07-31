import { NextResponse } from "next/server";
import { listCategoryStats, getBadkamerMarketBand } from "@/lib/offertes/aggregate";
import { openOffertesDb } from "@/lib/offertes/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const db = openOffertesDb();
    const categories = listCategoryStats(db);
    const badkamer = getBadkamerMarketBand(db);

    const totals = db
      .prepare(
        `SELECT
           (SELECT COUNT(*) FROM posts) AS posts,
           (SELECT COUNT(*) FROM comments) AS comments,
           (SELECT COUNT(*) FROM price_observations) AS observations`,
      )
      .get() as { posts: number; comments: number; observations: number };

    const latestRun = db
      .prepare(
        `SELECT id, started_at, finished_at, posts_upserted, comments_upserted, observations_upserted, notes
         FROM ingest_runs
         ORDER BY id DESC
         LIMIT 1`,
      )
      .get();

    return NextResponse.json({
      source: "r/Offertes via Arctic Shift",
      totals,
      badkamer,
      categories,
      latestRun: latestRun ?? null,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Offertes database niet beschikbaar",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 503 },
    );
  }
}
