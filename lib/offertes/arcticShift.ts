const BASE = "https://arctic-shift.photon-reddit.com/api";
const UA = "RenovatieCheckBot/0.1 (+https://github.com/reginaldevelops/renovatiecheck; offerte research)";

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Arctic Shift ${res.status} for ${url}`);
  }
  return res.json() as Promise<T>;
}

export interface ArcticPost {
  id: string;
  title?: string;
  selftext?: string;
  author?: string;
  created_utc?: number;
  permalink?: string;
  num_comments?: number;
  score?: number;
  url?: string;
}

export interface ArcticComment {
  id: string;
  link_id?: string;
  parent_id?: string;
  author?: string;
  body?: string;
  created_utc?: number;
  score?: number;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function fetchOffertesPosts(opts?: {
  pages?: number;
  limit?: number;
}): Promise<ArcticPost[]> {
  const pages = opts?.pages ?? 5;
  const limit = opts?.limit ?? 100;
  const byId = new Map<string, ArcticPost>();
  let before: number | undefined;

  for (let page = 0; page < pages; page++) {
    const params = new URLSearchParams({
      subreddit: "Offertes",
      limit: String(limit),
      sort: "desc",
      sort_type: "created_utc",
    });
    if (before) params.set("before", String(before));

    const data = await getJson<{ data: ArcticPost[] }>(
      `${BASE}/posts/search?${params}`,
    );
    const posts = data.data || [];
    if (posts.length === 0) break;

    let oldest = Number.POSITIVE_INFINITY;
    for (const post of posts) {
      byId.set(post.id, post);
      if (post.created_utc && post.created_utc < oldest) {
        oldest = post.created_utc;
      }
    }
    before = Number.isFinite(oldest) ? oldest : before;
    await sleep(350);
  }

  return [...byId.values()];
}

export async function fetchCommentsForPost(
  postId: string,
  limit = 100,
): Promise<ArcticComment[]> {
  const params = new URLSearchParams({
    link_id: `t3_${postId}`,
    limit: String(limit),
  });
  const data = await getJson<{ data: ArcticComment[] }>(
    `${BASE}/comments/search?${params}`,
  );
  return data.data || [];
}
