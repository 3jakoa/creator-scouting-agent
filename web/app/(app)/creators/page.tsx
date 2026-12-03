import { listCreators } from "@/lib/data";
import { BRANDS, STATUSES, type BrandSlug, type Status } from "@/lib/brands";
import { PageHead, Card, Chips } from "@/components/ui";
import CreatorRow from "@/components/CreatorRow";

export const metadata = { title: "All creators" };

export default async function Creators({ searchParams }: { searchParams: Promise<{ brand?: string; status?: string }> }) {
  const sp = await searchParams;
  const brand = BRANDS.some((b) => b.slug === sp.brand) ? (sp.brand as BrandSlug) : undefined;
  const status = STATUSES.some((s) => s.key === sp.status) ? (sp.status as Status) : "new";
  const all = await listCreators({ brand, limit: 5000 });
  const rows = all.filter((c) => c.status === status);
  const qs = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ brand, status, ...p })) if (v) u.set(k, v);
    return `/creators?${u}`;
  };

  return (
    <>
      <PageHead
        title="All creators"
        lead="Everyone the scout found, with the reason they fit. Change the status as you reach out."
        how={<>Statuses go New → Contacted → Replied → On Trybe. "Not now" keeps them out of the list without losing them, so they never come back as new.</>}
      />
      <div className="mb-3 flex gap-6 border-b border-line">
        {STATUSES.map((s) => (
          <a
            key={s.key}
            href={qs({ status: s.key })}
            className={`-mb-px border-b-2 px-3 pb-2.5 text-[15px] font-semibold ${s.key === status ? "border-brand text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}
          >
            {s.label} <span className="num text-sm font-normal text-ink-3">{all.filter((c) => c.status === s.key).length}</span>
          </a>
        ))}
      </div>
      <div className="mb-4">
        <Chips
          active={brand ?? "all"}
          items={[
            { key: "all", label: "All brands", href: qs({ brand: "" }) },
            ...BRANDS.map((b) => ({ key: b.slug, label: b.name, href: qs({ brand: b.slug }) })),
          ]}
        />
      </div>
      <Card>
        {rows.map((c) => <CreatorRow key={c.brand + c.creator_key} c={c} editable />)}
        {rows.length === 0 && <p className="px-5 py-4 text-[15px] text-ink-2">Nobody here yet.</p>}
      </Card>
    </>
  );
}
