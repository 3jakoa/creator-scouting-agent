import type { Creator } from "@/lib/types";
import { BrandTag, StatusPill, fmt } from "./ui";
import { External, Mail } from "./icons";
import StatusMenu from "./StatusMenu";

export default function CreatorRow({ c, editable }: { c: Creator; editable?: boolean }) {
  return (
    <div className="flex items-start gap-4 px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <a href={c.profile_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[15px] font-semibold hover:underline">
            @{c.handle} <span className="text-ink-3"><External /></span>
          </a>
          <span className="pill bg-sunk !text-[12px] text-ink-2">{c.platform === "tiktok" ? "TikTok" : "Instagram"}</span>
          <BrandTag slug={c.brand} />
        </div>
        <p className="mt-1 text-sm text-ink-2">
          <span className="text-ink">{c.evidence || c.content_summary}</span>
          {c.personal_hook && <span className="text-ink-3"> · Mention: {c.personal_hook}</span>}
        </p>
        <div className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-ink-3">
          <span className="num">{fmt(c.followers)} followers</span>
          <span>Age: {c.age_signal || "unknown"}</span>
          {c.email ? (
            <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1 text-brand hover:underline"><Mail /> {c.email}</a>
          ) : (
            <span>No email, DM only</span>
          )}
        </div>
      </div>
      <div className="shrink-0 pt-0.5">{editable ? <StatusMenu c={c} /> : <StatusPill status={c.status} />}</div>
    </div>
  );
}
