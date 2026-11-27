// Products pinned to the top of a category page, in this order. Everything else follows newest
// season first. Ranked by team from WooCommerce kids sales (Mar 2025 - Sep 2026):
// Juventus, Milan, Inter, Barcelona, Roma, Real Madrid, Napoli, Italia, PSG, Brasile.
export const CATEGORY_PRIORITY_SLUGS: Record<string, string[]> = {
  "completini-bambino": [
    // 26/27 kits of the best-selling teams, home first
    "kit-calcio-bambino-juventus-casa-2026-2027",
    "ac-milan-completino-bambino-home-2026-27",
    "inter-milan-completino-bambino-home-2026-27",
    "kit-calcio-bambino-italia-casa-2026-2027",
    "psg-completino-bambino-home-2026-27",
    "brasile-completino-bambino-home-2026-27",
    "italia-completino-bambino-away-2026-27",
    // Top teams with no 26/27 kids kit yet: latest home kit
    "25-26-kit-bambino-barcelona-home",
    "kit-bambini-25-26-roma-home",
    "real-madrid-completino-bambino-home-2025-26",
    "napoli-completino-bambino-home-2025-26",
  ],
};

// Pinned products first in list order; the rest keep their incoming order
export const pinPriority = <T extends { slug: string }>(items: T[], slugs: string[] = []) => {
  const rank = new Map(slugs.map((slug, index) => [slug, index]));
  return [...items].sort((a, b) => (rank.get(a.slug) ?? slugs.length) - (rank.get(b.slug) ?? slugs.length));
};
