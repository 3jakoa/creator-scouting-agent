import { listCreators, listRuns } from "@/lib/data";
import { currentUser } from "@/lib/session";
import { BRANDS, DAILY_TOTAL } from "@/lib/brands";
import { PageHead, Section, Card, Pill, Button, BrandTag, fmt } from "@/components/ui";
import CreatorRow from "@/components/CreatorRow";

export const metadata = { title: "Today" };

const day = (iso: string) => iso.slice(0, 10);

export default async function Today() {
  const [user, all, runs] = await Promise.all([currentUser(), listCreators({ limit: 5000 }), listRuns(2)]);
  const todayKey = new Date().toISOString().slice(0, 10);
  const todays = all.filter((c) => day(c.found_at) === todayKey);
  const fresh = all.filter((c) => c.status === "new");
  const withEmail = fresh.filter((c) => c.email);
  const replied = all.filter((c) => c.status === "replied");
  const noAge = fresh.filter((c) => /check/i.test(c.age_signal));
  const spend = runs.filter((r) => day(r.ran_at) === todayKey).reduce((s, r) => s + Number(r.apify_usd), 0);
  const first = user.name.split(" ")[0];
  const dateLine = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  const waiting = [
    replied.length > 0 && {
      pill: <Pill tone="warn">Replied</Pill>,
      text: (<><b>{replied.length}</b> {replied.length === 1 ? "creator wrote" : "creators wrote"} back. Answer while they're warm and send the Trybe invite.</>),
      action: <Button href="/creators?status=replied">See them</Button>,
    },
    withEmail.length > 0 && {
      pill: <Pill tone="brand">To contact</Pill>,
      text: (<><b>{withEmail.length}</b> new creators have an email. The rest only have a profile link, so a DM is the way in.</>),
      action: <Button href="/creators?status=new">Open list</Button>,
    },
    noAge.length > 0 && {
      pill: <Pill tone="lilac">Check age</Pill>,
      text: (<><b>{noAge.length}</b> don't say their age anywhere. Look at a video before you reach out: our buyers are mostly 45+.</>),
      action: <Button href="/creators?status=new">Check</Button>,
    },
  ].filter(Boolean) as { pill: React.ReactNode; text: React.ReactNode; action: React.ReactNode }[];

  return (
    <>
      <PageHead
        title={`Today, ${first}`}
        lead={`${dateLine}. Who's new, who wrote back and how today's search went.`}
        how={
          <>
            Every morning at 7:00 the scout searches TikTok and Instagram for UGC creators who fit each brand: {BRANDS.map((b) => `${b.name} ${b.daily}`).join(", ")}.
            Claude only counts a creator when their own bio or captions say it (age, faith, being a gay man), and saves that quote as the reason.
            Nobody shows up twice. Nothing is sent to anyone from here: you reach out yourself and mark the status.
          </>
        }
      />

      <Section title="Waiting on you" count={waiting.length}>
        {waiting.length === 0 ? (
          <Card><p className="px-5 py-4 text-[15px] text-ink-2">Nothing waiting. Tomorrow's creators arrive at 7:00.</p></Card>
        ) : (
          <Card>
            {waiting.map((w, i) => (
              <div key={i} className="flex items-start gap-4 px-5 py-3.5">
                <div className="w-28 shrink-0 pt-0.5">{w.pill}</div>
                <p className="flex-1 text-[15px] leading-relaxed">{w.text}</p>
                <div className="shrink-0">{w.action}</div>
              </div>
            ))}
          </Card>
        )}
      </Section>

      <Section title="Today's search" right={<span className="font-mono text-xs">Apify ${spend.toFixed(2)} today</span>}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
          <Stat label="All brands" value={todays.length} target={DAILY_TOTAL} />
          {BRANDS.map((b) => (
            <Stat key={b.slug} label={<BrandTag slug={b.slug} />} value={todays.filter((c) => c.brand === b.slug).length} target={b.daily} />
          ))}
        </div>
      </Section>

      <Section title="Newest creators" count={fresh.length} right={<a href="/creators" className="font-semibold hover:text-ink">All creators →</a>}>
        <Card>
          {fresh.slice(0, 6).map((c) => <CreatorRow key={c.brand + c.creator_key} c={c} />)}
          {fresh.length === 0 && <p className="px-5 py-4 text-ink-2">No new creators yet.</p>}
        </Card>
      </Section>
    </>
  );
}

function Stat({ label, value, target }: { label: React.ReactNode; value: number; target: number }) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  const short = value < target;
  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-card">
      <div className="text-[13px] font-semibold text-ink-2">{label}</div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="font-display text-[28px] font-extrabold num">{fmt(value)}</span>
        <span className="text-sm text-ink-3 num">of {target}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sunk">
        <div className={`h-full rounded-full ${short ? "bg-warn" : "bg-brand"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
