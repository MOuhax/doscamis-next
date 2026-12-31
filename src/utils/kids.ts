import { catalogueSource } from "../i18n/catalogueSource";
import { getShirtSeason } from "./season";

// Adult and kids versions of a shirt are separate products (different price, photos and sizes).
// Nothing in the database links them, so the pair comes from the title: same team, same kit,
// same season and no leftover words ("V2", "MBAPPE", "Long Sleeve") on either side.

export const KIDS_CATEGORY_SLUG = "completini-bambino";

type Titled = { title: string; category?: { slug: string } | null };

const KIDS_TITLE = /\b(infantil|bambin[oi]|kid['’]?s|youth)\b/i;

export const isKidsProduct = ({ title, category }: Titled) =>
  category?.slug === KIDS_CATEGORY_SLUG || category?.slug === "kids" || KIDS_TITLE.test(title);

// Imports mix Italian and English names for the same thing
const ALIASES: [RegExp, string][] = [
  [/\binter milan\b/g, "inter"],
  [/\b(ac|as|ss|ssc|fc|cf|figc)\b/g, " "],
  [/\bbarcellona\b/g, "barcelona"],
  [/\bbayern (monaco|munich)\b/g, "bayern"],
  [/\bborussia dortmund\b/g, "dortmund"],
  [/\b(man|manchester) (utd|united)\b/g, "manchesterunited"],
  [/\b(olympique )?marsiglia\b|\bmarseille\b/g, "marseille"],
  [/\bitaly\b/g, "italia"],
  [/\bspain\b/g, "spagna"],
  [/\bgermany\b/g, "germania"],
  [/\bjapan\b/g, "giappone"],
  [/\bportugal\b/g, "portogallo"],
  [/\bbelgium\b/g, "belgio"],
  [/\b(brazil|brasil)\b/g, "brasile"],
  [/\bmexico\b/g, "messico"],
  [/\bnorway\b/g, "norvegia"],
  [/\bstati uniti\b/g, "usa"],
  [/\bpaesi bassi\b/g, "olanda"],
  [/\bcasa\b/g, "home"],
  [/\btrasferta\b/g, "away"],
  [/\bterza\b/g, "third"],
  [/\bquarta\b/g, "fourth"],
  [/\b(goalkeeper|gk)\b/g, "portiere"],
  // Descriptive words that don't change which shirt it is
  [/\b(maglia|kit|calcio|completin[oi]|infantil|bambin[oi]|kids?|youth|jersey|shirt|uomo|mens?|mondiali|coppa del mondo|by (joma|macron|mizuno|new balance|adidas|puma|nike))\b/g, " "],
];

const KITS = ["home", "away", "third", "fourth", "portiere"];

/** Identifies one shirt across its adult and kids versions; null when the title is too vague to pair. */
export function getPairKey(title: string): string | null {
  title = catalogueSource(title);
  let text = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]s\b/g, "s");

  const season = getShirtSeason(title);
  if (!season) return null;

  text = text
    .replace(/\b(?:20)?\d{2}\s*[/-]\s*(?:20)?\d{2}\b|\b20\d{2}\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ");
  for (const [pattern, replacement] of ALIASES) text = text.replace(pattern, replacement);

  const words = text.split(/\s+/).filter(Boolean);
  // "Juventus 2024/25" doesn't say which kit it is
  if (words.length < 2 || !words.some((word) => KITS.includes(word))) return null;
  return `${[...new Set(words)].sort().join(" ")}|${season}`;
}
