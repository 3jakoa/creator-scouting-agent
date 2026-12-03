import { BRANDS } from "@/lib/brands";
import { SOURCES } from "@/lib/sources";
import { PageHead, Section, Card, BrandTag, fmt } from "@/components/ui";

export const metadata = { title: "Where we look" };

export default function Sources() {
  return (
    <>
      <PageHead
        title="Where we look"
        lead="The hashtags the scout searches each morning and the rule a creator has to meet."
        how={<>To change a hashtag or a rule, edit the brand file in the repository (brands/&lt;brand&gt;.yaml). The next morning's run uses it.</>}
      />
      {BRANDS.map((b) => {
        const s = SOURCES[b.slug];
        return (
          <Section key={b.slug} title={b.name} right={<span className="num">{b.daily} a day</span>}>
            <Card>
              <div className="px-5 py-3.5">
                <div className="mb-1 text-[13px] font-semibold text-ink-3"><BrandTag slug={b.slug} /> · fits when</div>
                <p className="text-[15px]">{s.rule}</p>
              </div>
              <div className="px-5 py-3.5">
                <div className="mb-2 text-[13px] font-semibold text-ink-3">TikTok and Instagram hashtags</div>
                <div className="flex flex-wrap gap-1.5">
                  {s.hashtags.map((h) => (
                    <span key={h} className="pill bg-sunk font-mono !text-[12.5px] !font-medium text-ink-2">#{h}</span>
                  ))}
                </div>
              </div>
              <div className="px-5 py-3.5 text-sm text-ink-2">
                Followers between <b className="num">{fmt(s.followers[0])}</b> and <b className="num">{fmt(s.followers[1])}</b>, US only.
              </div>
            </Card>
          </Section>
        );
      })}
      <Section title="Coming next">
        <Card>
          <p className="px-5 py-3.5 text-[15px] text-ink-2">
            Creators who already post ads for competitors (Lookout → Creators), so we start with people who know how to sell this category.
          </p>
        </Card>
      </Section>
    </>
  );
}
