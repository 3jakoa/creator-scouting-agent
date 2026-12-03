// Mirror of ../brands/*.yaml so the page can show where the scout looks.
// Keep in sync when hashtags change (the scout reads the YAML, not this file).
import type { BrandSlug } from "./brands";

export const SOURCES: Record<BrandSlug, { rule: string; hashtags: string[]; followers: [number, number] }> = {
  nicetomeet: {
    rule: "Says in bio or captions that they are 45+ (age, Gen X, empty nester, retired, grandma/grandpa) and makes talking-to-camera content.",
    hashtags: ["over50", "genx", "emptynester", "over50andfabulous", "ugcover40", "midlifewomen", "retiredlife", "grandmasoftiktok", "ugccreator50plus", "fiftyandfabulous"],
    followers: [2000, 250000],
  },
  comebelong: {
    rule: "Publicly expresses their own Christian faith in bio or captions. Older (35+) preferred: half our buyers are 45+.",
    hashtags: ["christiantiktok", "faithoverfear", "christiancreator", "christianmom", "christiancouple", "christianlife", "christianwomen", "bibleverse", "hostingtips", "dinnerparty"],
    followers: [2000, 250000],
  },
  mingleo: {
    rule: "A man who publicly identifies as gay in his own bio or captions. 35–60 preferred.",
    hashtags: ["gaycouple", "gayover40", "gayover50", "gaydad", "gaylifestyle", "gaycreator", "gayvlog", "queermen"],
    followers: [2000, 250000],
  },
};
