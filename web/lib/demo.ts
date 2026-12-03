// Made-up creators so the app can be looked at without the database.
// Never put real creator data in this file: the repository may be public.
import type { Creator, Run } from "./types";
import type { BrandSlug, Status } from "./brands";

const today = new Date();
const iso = (daysAgo: number) => new Date(today.getTime() - daysAgo * 864e5).toISOString();

const rows: [BrandSlug, "tiktok" | "instagram", string, number, string, string, string, Status, number][] = [
  ["nicetomeet", "tiktok", "demo_lindaover50", 41200, "50+ (bio)", "\"empty nester, 56, learning to make new friends\"", "linda@example.com", "new", 0],
  ["nicetomeet", "instagram", "demo_genx_karen", 18300, "Gen X (bio)", "\"Gen X mom of 3 grown kids\"", "", "new", 0],
  ["nicetomeet", "tiktok", "demo_retiredrick", 9800, "60s (captions)", "\"retired at 61 and bored\"", "rick@example.com", "new", 0],
  ["nicetomeet", "instagram", "demo_ugcwithpam", 27400, "check face", "\"UGC creator, lifestyle, Ohio\"", "pam@example.com", "contacted", 1],
  ["nicetomeet", "tiktok", "demo_widowedwendy", 12600, "50+ (bio)", "\"widowed at 52, starting over\"", "wendy@example.com", "replied", 2],
  ["comebelong", "instagram", "demo_faithfulfriday", 22100, "30s (captions)", "\"Jesus follower, wife, hostess\"", "hello@example.com", "new", 0],
  ["comebelong", "tiktok", "demo_churchdinnerdan", 6400, "40s (bio)", "\"Christian dad, small group leader\"", "", "new", 0],
  ["comebelong", "instagram", "demo_gracetable", 35800, "check face", "\"faith over fear · hosting tips\"", "grace@example.com", "on_trybe", 3],
  ["mingleo", "tiktok", "demo_gaydad_atl", 15400, "40s (bio)", "\"gay dad of two, Atlanta\"", "", "new", 0],
  ["mingleo", "instagram", "demo_mike_and_husband", 44800, "50+ (captions)", "\"my husband and I, 22 years\"", "mike@example.com", "contacted", 1],
  ["mingleo", "tiktok", "demo_queerover50", 8100, "50+ (bio)", "\"gay, 54, he/him\"", "", "no", 2],
];

export const DEMO_CREATORS: Creator[] = rows.map(([b, p, h, f, age, ev, email, status, d]) => ({
  brand: b,
  creator_key: `${p}:${h}`,
  platform: p,
  handle: h,
  display_name: h.replace(/^demo_/, ""),
  profile_url: p === "tiktok" ? `https://www.tiktok.com/@${h}` : `https://www.instagram.com/${h}/`,
  email,
  followers: f,
  age_signal: age,
  evidence: ev,
  content_summary: "Talks to camera about everyday life.",
  personal_hook: "Their video about Sunday dinners.",
  score: 70,
  status,
  found_at: iso(d),
}));

export const DEMO_RUNS: Run[] = [0, 1, 2].flatMap((d, i) =>
  (["nicetomeet", "comebelong", "mingleo"] as const).map((b, j) => ({
    id: i * 3 + j,
    ran_at: iso(d),
    brand: b,
    found: [180, 120, 90][j],
    new_fits: [25, 15, 10][j] - (d === 0 && b === "comebelong" ? 3 : 0),
    apify_usd: [0.7, 0.5, 0.35][j],
  })),
);
