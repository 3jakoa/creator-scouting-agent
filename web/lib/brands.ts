export type BrandSlug = "nicetomeet" | "comebelong" | "mingleo";

export const BRANDS: { slug: BrandSlug; short: string; name: string; daily: number; dot: string }[] = [
  { slug: "nicetomeet", short: "NTM", name: "NiceToMeet", daily: 25, dot: "#f59e0b" },
  { slug: "comebelong", short: "CB", name: "ComeBelong", daily: 15, dot: "#60a5fa" },
  { slug: "mingleo", short: "MNG", name: "Mingleo", daily: 10, dot: "#c084fc" },
];

export const DAILY_TOTAL = BRANDS.reduce((s, b) => s + b.daily, 0);

export function brand(slug: string) {
  return BRANDS.find((b) => b.slug === slug) ?? BRANDS[0];
}

export const STATUSES = [
  { key: "new", label: "New", tone: "brand" },
  { key: "contacted", label: "Contacted", tone: "sky" },
  { key: "replied", label: "Replied", tone: "warn" },
  { key: "on_trybe", label: "On Trybe", tone: "ok" },
  { key: "no", label: "Not now", tone: "muted" },
] as const;
export type Status = (typeof STATUSES)[number]["key"];
