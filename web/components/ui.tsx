import { brand as brandOf, STATUSES } from "@/lib/brands";

export function PageHead({ title, lead, how, right }: { title: React.ReactNode; lead: string; how?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <header className="mb-7">
      <div className="flex items-start gap-4">
        <h1 className="font-display text-[34px] font-extrabold leading-tight tracking-tight">{title}</h1>
        {right && <div className="ml-auto pt-2">{right}</div>}
      </div>
      <p className="mt-1.5 text-[15px] text-ink-2">{lead}</p>
      {how && (
        <details className="mt-1 text-[15px] text-ink-2">
          <summary className="font-semibold text-ink-2 hover:text-ink">How this works ›</summary>
          <div className="mt-2 max-w-2xl rounded-xl border border-line bg-sunk p-4 text-sm leading-relaxed">{how}</div>
        </details>
      )}
    </header>
  );
}

export function Section({ title, count, right, children }: { title: string; count?: number; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <div className="mb-2.5 flex items-baseline gap-2">
        <h2 className="font-display text-[17px] font-bold">{title}</h2>
        {count !== undefined && <span className="text-sm text-ink-3 num">{count}</span>}
        {right && <div className="ml-auto text-sm text-ink-2">{right}</div>}
      </div>
      {children}
    </section>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-line bg-surface shadow-card divide-y divide-line ${className}`}>{children}</div>;
}

const TONES: Record<string, string> = {
  brand: "bg-brand-tint text-brand",
  sky: "bg-sky-tint text-sky",
  warn: "bg-warn-tint text-warn",
  ok: "bg-ok-tint text-ok",
  danger: "bg-danger-tint text-danger",
  lilac: "bg-lilac-tint text-lilac",
  muted: "bg-sunk text-ink-3",
};
export function Pill({ tone = "muted", children }: { tone?: string; children: React.ReactNode }) {
  return <span className={`pill ${TONES[tone] ?? TONES.muted}`}>{children}</span>;
}

export function StatusPill({ status }: { status: string }) {
  const s = STATUSES.find((x) => x.key === status) ?? STATUSES[0];
  return <Pill tone={s.tone}>{s.label}</Pill>;
}

export function BrandTag({ slug }: { slug: string }) {
  const b = brandOf(slug);
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-2">
      <span className="size-2 rounded-full" style={{ background: b.dot }} />
      {b.name}
    </span>
  );
}

export function Button({ href, children, primary }: { href: string; children: React.ReactNode; primary?: boolean }) {
  return (
    <a
      href={href}
      className={
        primary
          ? "inline-flex min-h-8 items-center rounded-lg bg-brand px-3 text-xs font-bold text-on-brand hover:opacity-90"
          : "inline-flex min-h-8 items-center whitespace-nowrap rounded-lg border border-line-strong bg-surface px-2.5 text-xs font-semibold text-ink hover:bg-hover"
      }
    >
      {children}
    </a>
  );
}

export function Chips({ items, active }: { items: { key: string; label: string; href: string; count?: number }[]; active: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((c) => (
        <a
          key={c.key}
          href={c.href}
          className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-sm font-semibold transition ${
            c.key === active ? "border-pill bg-pill text-pill-fg" : "border-line-strong text-ink hover:bg-hover"
          }`}
        >
          {c.label}
          {c.count !== undefined && <span className="num text-xs opacity-70">{c.count}</span>}
        </a>
      ))}
    </div>
  );
}

export const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
