"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Users, Hash, Clock, Search, Grid } from "./icons";

type Item = { href: string; label: string; icon: React.ReactNode; badge?: number };

export default function Sidebar({ user, newCount, demo }: { user: { name: string; image: string | null }; newCount: number; demo: boolean }) {
  const path = usePathname();
  const groups: { title?: string; items: Item[] }[] = [
    { items: [{ href: "/", label: "Today", icon: <Sun /> }] },
    {
      title: "Creators",
      items: [
        { href: "/creators", label: "All creators", icon: <Users />, badge: newCount },
        { href: "/sources", label: "Where we look", icon: <Hash /> },
      ],
    },
    { title: "Every day", items: [{ href: "/runs", label: "Daily runs", icon: <Clock /> }] },
  ];
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <aside className="sticky top-0 z-30 md:flex md:h-screen md:w-[230px] md:flex-col md:px-2.5 md:py-3">
      <div className="flex items-center gap-2.5 px-1.5 pb-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" className="size-7 rounded-lg" />
        <span className="font-display text-[17px] font-bold tracking-tight">Outreach</span>
        {demo && <span className="pill ml-auto bg-warn-tint text-warn !text-[11px]">Demo</span>}
      </div>
      <button className="mb-3 flex h-9 w-full items-center gap-2 rounded-lg border border-line-strong bg-surface px-2.5 text-sm text-ink-3">
        <Search /> <span>Find a creator…</span>
        <kbd className="ml-auto rounded border border-line-strong px-1 font-mono text-[11px]">⌘K</kbd>
      </button>
      <nav className="flex flex-col gap-0.5">
        {groups.map((g, i) => (
          <div key={i} className="flex flex-col gap-0.5">
            {g.title && <div className="px-2.5 pt-3 pb-1 text-[12.5px] font-semibold uppercase tracking-wide text-ink-3">{g.title}</div>}
            {g.items.map((it) => (
              <Link
                key={it.href}
                href={it.href}
                className={`flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-sm transition ${
                  active(it.href) ? "bg-surface font-bold text-ink shadow-card" : "text-ink hover:bg-hover"
                }`}
              >
                <span className="text-ink-2">{it.icon}</span>
                {it.label}
                {!!it.badge && (
                  <span className="ml-auto min-w-5 rounded-full bg-brand px-1.5 text-center text-xs font-bold leading-5 text-on-brand num">{it.badge}</span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="mt-auto flex items-center gap-2.5 border-t border-line px-1.5 pt-3">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="size-7 rounded-full" />
        ) : (
          <span className="grid size-7 place-items-center rounded-full bg-ok-tint text-xs font-bold text-ok">{user.name[0]}</span>
        )}
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-semibold">{user.name}</div>
          <div className="text-xs text-ink-3">Member</div>
        </div>
        <a href="https://apps.meetminded.com/" title="All MeetMinded apps" className="ml-auto rounded-md p-1.5 text-ink-2 hover:bg-hover">
          <Grid />
        </a>
      </div>
    </aside>
  );
}
