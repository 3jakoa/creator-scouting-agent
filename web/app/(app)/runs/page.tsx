import { listRuns } from "@/lib/data";
import { BRANDS } from "@/lib/brands";
import { PageHead, Section, Card, Pill, BrandTag } from "@/components/ui";

export const metadata = { title: "Daily runs" };

export default async function Runs() {
  const runs = await listRuns(14);
  const days = [...new Set(runs.map((r) => r.ran_at.slice(0, 10)))];
  const total = runs.reduce((s, r) => s + Number(r.apify_usd), 0);
  return (
    <>
      <PageHead
        title="Daily runs"
        lead="One search a morning per brand: how many it looked at, how many fit and what it cost."
        how={<>The run happens on GitHub Actions at 7:00 Ljubljana time. If a brand comes in short, the hashtags are running dry: add new ones under Where we look.</>}
      />
      <Section title="Last 14 days" right={<span className="font-mono text-xs">Apify ${total.toFixed(2)}</span>}>
        <Card>
          {days.map((d) => (
            <div key={d} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3.5">
              <span className="w-28 font-mono text-[13px] text-ink-2">{new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
              {BRANDS.map((b) => {
                const r = runs.find((x) => x.ran_at.slice(0, 10) === d && x.brand === b.slug);
                if (!r) return <span key={b.slug} className="flex items-center gap-2"><BrandTag slug={b.slug} /><Pill tone="danger">No run</Pill></span>;
                const short = r.new_fits < b.daily;
                return (
                  <span key={b.slug} className="flex items-center gap-2 text-sm">
                    <BrandTag slug={b.slug} />
                    <span className={`num font-semibold ${short ? "text-warn" : ""}`}>{r.new_fits}/{b.daily}</span>
                    <span className="num text-ink-3">of {r.found} looked at</span>
                  </span>
                );
              })}
            </div>
          ))}
          {days.length === 0 && <p className="px-5 py-4 text-ink-2">No runs yet.</p>}
        </Card>
      </Section>
    </>
  );
}
