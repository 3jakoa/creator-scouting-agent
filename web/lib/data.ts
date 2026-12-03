import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Creator, Run } from "./types";
import type { BrandSlug, Status } from "./brands";
import { DEMO_CREATORS, DEMO_RUNS } from "./demo";

export const isDemo = () => process.env.DEMO === "1" || !process.env.SUPABASE_URL;

function db() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
}

const COLS =
  "brand,creator_key,platform,handle,display_name,profile_url,email,followers,age_signal,evidence,content_summary,personal_hook,score,status,found_at";

export async function listCreators(opts: { brand?: BrandSlug; status?: Status; limit?: number } = {}): Promise<Creator[]> {
  if (isDemo()) {
    return DEMO_CREATORS.filter(
      (c) => (!opts.brand || c.brand === opts.brand) && (!opts.status || c.status === opts.status),
    ).slice(0, opts.limit ?? 500);
  }
  let q = db().from("candidates").select(COLS).gt("score", 0).order("found_at", { ascending: false }).limit(opts.limit ?? 500);
  if (opts.brand) q = q.eq("brand", opts.brand);
  if (opts.status) q = q.eq("status", opts.status);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []) as Creator[];
}

export async function statusCounts(): Promise<Record<string, number>> {
  const all = await listCreators({ limit: 5000 });
  const out: Record<string, number> = {};
  for (const c of all) out[c.status] = (out[c.status] ?? 0) + 1;
  return out;
}

export async function listRuns(days = 14): Promise<Run[]> {
  if (isDemo()) return DEMO_RUNS;
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const { data, error } = await db().from("scout_runs").select("*").gte("ran_at", since).order("ran_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Run[];
}

export async function setStatus(brand: BrandSlug, creatorKey: string, status: Status) {
  if (isDemo()) return;
  const { error } = await db()
    .from("candidates")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("brand", brand)
    .eq("creator_key", creatorKey);
  if (error) throw new Error(error.message);
}
