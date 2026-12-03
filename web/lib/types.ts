import type { BrandSlug, Status } from "./brands";

export type Creator = {
  brand: BrandSlug;
  creator_key: string;
  platform: "tiktok" | "instagram";
  handle: string;
  display_name: string;
  profile_url: string;
  email: string;
  followers: number;
  age_signal: string;
  evidence: string;
  content_summary: string;
  personal_hook: string;
  score: number;
  status: Status;
  found_at: string; // ISO
};

export type Run = {
  id: number;
  ran_at: string;
  brand: BrandSlug;
  found: number;
  new_fits: number;
  apify_usd: number;
};
