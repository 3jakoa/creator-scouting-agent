import { STATUSES } from "@/lib/brands";
import type { Creator } from "@/lib/types";
import { updateStatus } from "@/app/actions";

export default function StatusMenu({ c }: { c: Creator }) {
  return (
    <form action={updateStatus} className="flex items-center gap-1.5">
      <input type="hidden" name="brand" value={c.brand} />
      <input type="hidden" name="key" value={c.creator_key} />
      <select
        name="status"
        defaultValue={c.status}
        className="h-8 rounded-lg border border-line-strong bg-surface px-2 text-xs font-semibold text-ink"
      >
        {STATUSES.map((s) => (
          <option key={s.key} value={s.key}>{s.label}</option>
        ))}
      </select>
      <button className="h-8 rounded-lg border border-line-strong px-2.5 text-xs font-semibold hover:bg-hover">Save</button>
    </form>
  );
}
