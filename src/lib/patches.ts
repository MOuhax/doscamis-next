export const PATCH_PRICE = 2.49;
export const MAX_PATCHES_PER_ITEM = 10;

export type ProductPatch = {
  slug: string;
  label: string;
  image: string;
};

export type PatchCategory = {
  title: string;
  patches: ProductPatch[];
};

export const PATCH_CATEGORIES: PatchCategory[] = [
  {
    title: "CAMPIONATI EUROPEI",
    patches: [
      { slug: "serie-a-2024-25", label: "SERIE A 2024/25", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/serie-a-2024-25.jpg" },
      { slug: "serie-a-2022-23", label: "SERIE A 2022/23", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/serie-a-2022-23.webp" },
      { slug: "serie-b-21-22", label: "SERIE B 21/22", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/serie-b-21-22.webp" },
      { slug: "ligue-1-23-24", label: "LIGUE 1 23/24", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/ligue-1-23-24.png" },
      { slug: "la-liga-21-22", label: "LA LIGA 21/22", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/la-liga-21-22.jpg" },
      { slug: "la-liga-23-24", label: "LA LIGA 23/24", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/la-liga-23-24.webp" },
      { slug: "premier-league-2021-22", label: "PREMIER LEAGUE 2021/22", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/premier-league-2021-22.webp" },
      { slug: "bundesliga-23-24", label: "BUNDESLIGA 23/24", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/bundesliga-23-24.png" },
    ],
  },
  {
    title: "CHAMPIONS LEAGUE",
    patches: [
      { slug: "foundation", label: "FOUNDATION", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/foundation.png" },
      { slug: "respect", label: "RESPECT", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/respect.png" },
      { slug: "champions-league-foundation", label: "CHAMPIONS LEAGUE FOUNDATION", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/champions-league-foundation.png" },
      { slug: "champions-league-4", label: "CHAMPIONS LEAGUE (4)", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/champions-league-4.png" },
      { slug: "champions-league-5", label: "CHAMPIONS LEAGUE (5)", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/champions-league-5.jpg" },
      { slug: "champions-league-6", label: "CHAMPIONS LEAGUE (6)", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/champions-league-6.png" },
      { slug: "champions-league-7", label: "CHAMPIONS LEAGUE (7)", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/champions-league-7.png" },
      { slug: "champions-league-13", label: "CHAMPIONS LEAGUE (13)", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/champions-league-13.png" },
      { slug: "champions-league-14", label: "CHAMPIONS LEAGUE (14)", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/champions-league-14.png" },
      { slug: "vittoria-real-madrid", label: "VITTORIA REAL MADRID", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/vittoria-real-madrid.png" },
    ],
  },
  {
    title: "EUROPA LEAGUE",
    patches: [
      { slug: "uefa-europa-league-23-24", label: "UEFA EUROPA LEAGUE 23/24", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/uefa-europa-league-23-24.png" },
      { slug: "uefa-europa-conference-league", label: "UEFA EUROPA CONFERENCE LEAGUE", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/uefa-europa-conference-league.png" },
      { slug: "uefa-supercup", label: "UEFA SUPERCUP", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/uefa-supercup.png" },
      { slug: "uefa-europa-league-21-22-6", label: "UEFA EUROPA LEAGUE 21-22 (6)", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/uefa-europa-league-21-22-6.png" },
    ],
  },
  {
    title: "STEMMI",
    patches: [
      { slug: "coccarda-coppa-italia", label: "COCCARDA COPPA ITALIA", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/coccarda-coppa-italia.png" },
      { slug: "scudetto", label: "SCUDETTO", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/scudetto.png" },
      { slug: "supercup", label: "SUPERCUP", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/supercup.webp" },
      { slug: "coppa-italia", label: "COPPA ITALIA", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/coppa-italia.webp" },
    ],
  },
  {
    title: "SPONSOR",
    patches: [
      { slug: "upbit", label: "UPBIT", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/upbit.webp" },
      { slug: "msc", label: "MSC", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/msc.webp" },
      { slug: "gate-io", label: "GATE IO", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/gate-io.png" },
      { slug: "bitget", label: "BITGET", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/bitget.png" },
      { slug: "wefox", label: "WEFOX", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/wefox.webp" },
      { slug: "bitmex", label: "BITMEX", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/bitmex.webp" },
      { slug: "fondazione-milan", label: "FONDAZIONE MILAN", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/fondazione-milan.webp" },
      { slug: "upower", label: "UPOWER", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/upower.png" },
      { slug: "cygames", label: "CYGAMES", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/cygames.png" },
      { slug: "aeroitalia", label: "AEROITALIA", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/aeroitalia.jpg" },
      { slug: "stc", label: "STC", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/stc.png" },
      { slug: "azimut", label: "AZIMUT", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/azimut.jpg" },
      { slug: "auberge-resorts", label: "AUBERGE RESORTS", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/auberge-resorts.webp" },
      { slug: "bitpanda", label: "BITPANDA", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/bitpanda.png" },
      { slug: "white-bit", label: "WHITE BIT", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/white-bit.png" },
    ],
  },
  {
    title: "MONDIALI PER CLUB",
    patches: [
      { slug: "mondiali-x-club", label: "MONDIALI X CLUB", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/mondiali-x-club.png" },
    ],
  },
  {
    title: "MONDIALI 2026",
    patches: [
      { slug: "fifa", label: "FIFA", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/fifa.jpg" },
      { slug: "mexico-vs-canada", label: "MEXICO VS CANADA", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/mexico-vs-canada.jpg" },
      { slug: "patch-world-cup-2026", label: "PATCH WORLD CUP 2026", image: "https://res.cloudinary.com/vanqokpl/image/upload/2tskits/patches/patch-world-cup-2026.png" },
    ],
  },
];

const patchesBySlug = new Map(
  PATCH_CATEGORIES.flatMap((category) => category.patches).map((patch) => [patch.slug, patch]),
);

export function getPatchBySlug(slug: string) {
  return patchesBySlug.get(slug);
}
