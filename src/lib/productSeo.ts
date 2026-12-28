/**
 * Search-friendly title and meta description for product pages.
 * Product names come from several imports (WooCommerce, Shopify, suppliers), so they mix
 * English and Italian, ALL CAPS and season formats. Italians search "maglia <team> <season>",
 * "tuta <team>", so the title leads with the Italian product word and a full season.
 * The visible product name (H1) is left untouched.
 */

type Kind = {
  label: string;
  // Title signals for this kind, in English or Italian
  detect: RegExp;
  // The title already names the product in Italian, so no prefix is added
  italian: RegExp;
  categories: string[];
  // English words the Italian prefix replaces
  drop?: RegExp;
  kids?: boolean;
};

// Most specific first: "Training Kit" and "Training Short" must not read as a tracksuit
const KINDS: Kind[] = [
  {
    label: "Pantaloncini Allenamento",
    detect: /\btraining shorts?\b|\bpantaloncin/,
    italian: /\bpantaloncin/,
    categories: ["completi-corti"],
    drop: /\btraining shorts?\b/gi,
  },
  {
    label: "Kit Allenamento",
    detect: /\btraining kit\b|\bkit allenamento\b/,
    italian: /\bkit allenamento\b/,
    categories: ["set-training-kit"],
    drop: /\btraining kit\b/gi,
  },
  {
    label: "Completino Bambino",
    detect: /\bcompletino\b|\bkit (calcio )?bambin[io]\b/,
    italian: /\bcompletino\b|\bkit (calcio )?bambin[io]\b/,
    categories: ["completini-bambino", "kids"],
    drop: /\bkids\b/gi,
    kids: true,
  },
  {
    // Youth shirts sold on their own, without shorts
    label: "Maglia Bambino",
    detect: /\bmaglia bambino\b|\bkid[’']?s\b|\byouth\b/,
    italian: /\bmaglia bambino\b/,
    categories: [],
    drop: /\b(kid[’']?s|youth|jersey)\b/gi,
    kids: true,
  },
  {
    label: "Tuta",
    detect: /\btracksuit\b|\btut[ae]\b/,
    italian: /\btut[ae]\b/,
    categories: ["completi-lunghi", "tute"],
    drop: /\b(tracksuit|training)\b/gi,
  },
];

const SHIRT: Kind = {
  label: "Maglia",
  detect: /(?!)/,
  italian: /\bmaglia\b/,
  categories: [],
  drop: /\bjersey\b/gi,
};

// Words that stay upper case when an ALL CAPS title is converted
const ACRONYMS = new Set([
  "ac", "as", "fc", "cf", "sc", "ss", "ssc", "psg", "usa", "uk", "ucl", "figc", "ea7", "ca", "rtw", "d&p",
]);

export function fixCase(title: string) {
  const letters = title.replace(/[^a-zA-Z]/g, "");
  const upper = letters.replace(/[^A-Z]/g, "");
  if (letters.length === 0 || upper.length / letters.length < 0.7) return title;

  return title
    .toLowerCase()
    .split(" ")
    .map((word) =>
      word === "x" || word === "del" || word === "di"
        ? word
        : ACRONYMS.has(word)
          ? word.toUpperCase()
          : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
}

// "26/27", "24-25", "202526" -> "2026/27"; retro "92/93" -> "1992/93"
function fullSeason(title: string) {
  return title
    .replace(/\b(20\d{2})(\d{2})\b/, (match, start, end) =>
      Number(end) === (Number(start.slice(2)) + 1) % 100 ? `${start}/${end}` : match
    )
    .replace(/\b(\d{2})\s*[/-]\s*(\d{2})\b/, (match, start, end) => {
      if (Number(end) !== (Number(start) + 1) % 100) return match;
      const century = Number(start) < 50 ? "20" : "19";
      return `${century}${start}/${end}`;
    });
}

// "2026 Perù Home" -> "Perù Home 2026": the team name should come right after "Maglia"
function seasonLast(name: string) {
  const match = name.match(/^((?:19|20)\d{2}(?:\/\d{2})?)\s+(.+)$/);
  return match ? `${match[2]} ${match[1]}` : name;
}

function getKind(title: string, categorySlug?: string | null) {
  const text = title.toLowerCase();
  const byTitle = KINDS.find((kind) => kind.detect.test(text));
  const byCategory = KINDS.find((kind) => categorySlug && kind.categories.includes(categorySlug));
  // "PSG Home 25/26 – Kids" in the kids-kit collection is a full kit, not just a shirt
  if (byTitle?.label === "Maglia Bambino" && byCategory?.kids) return byCategory;
  return byTitle ?? byCategory ?? SHIRT;
}

export function getProductSeoTitle(title: string, categorySlug?: string | null) {
  const kind = getKind(title, categorySlug);
  let name = fullSeason(fixCase(title.trim()))
    // Kept vague on purpose: no "replica" wording in search results
    .replace(/\breplica\b/gi, " ")
    .replace(/\bmen[’']s\b/gi, " ");

  // "Women's" becomes "Donna" right after the product word
  const women = /\bwomen[’']s\b/i.test(name);
  if (women) name = name.replace(/\bwomen[’']s\b/gi, " ");

  if (!kind.italian.test(name.toLowerCase())) {
    if (kind.drop) name = name.replace(kind.drop, " ");
    const label = women ? `${kind.label} Donna` : kind.label;
    name = `${label} ${seasonLast(name.replace(/\s{2,}/g, " ").trim())}`;
  }

  return name
    .replace(/\s+[–-]\s*$/, "")
    .replace(/\s+[–-]\s+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function getProductSeoDescription(title: string, price: number, categorySlug?: string | null) {
  const kind = getKind(title, categorySlug);
  const name = getProductSeoTitle(title, categorySlug);
  const sizes = kind.kids ? "Taglie per bambino." : "Taglie S-XXL.";
  return `${name} a €${price.toFixed(2)} su 2TSKits. ${sizes} Spedizione gratuita in Italia e reso facile.`;
}
