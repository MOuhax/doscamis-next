import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "../src/lib/prismaDB";

const APPLY = process.argv.includes("--apply");
const BACKUP_DIR = path.join(process.cwd(), "catalog-backups");

const cleanWhitespace = (value: string) =>
  value.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

const normalizedWords = (value: string) =>
  cleanWhitespace(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const TEAM_ALIASES: Array<[string, string]> = [
  ["paris saint germain", "PSG"], ["inter milan", "Inter"], ["internazionale", "Inter"],
  ["ac milan", "AC Milan"], ["manchester united", "Manchester United"],
  ["manchester city", "Manchester City"], ["real madrid", "Real Madrid"],
  ["atletico madrid", "Atletico Madrid"], ["athletic bilbao", "Athletic Bilbao"],
  ["borussia dortmund", "Borussia Dortmund"], ["bayern monaco", "Bayern Monaco"],
  ["bayern munich", "Bayern Monaco"], ["bayer leverkusen", "Bayer Leverkusen"],
  ["sporting lisbona", "Sporting Lisbona"], ["sporting lisbon", "Sporting Lisbona"],
  ["olympique marsiglia", "Marsiglia"], ["olympique marseille", "Marsiglia"],
  ["real betis", "Real Betis"], ["betis siviglia", "Real Betis"],
  ["as roma", "AS Roma"], ["as monaco", "AS Monaco"], ["fc porto", "FC Porto"],
  ["inter miami", "Inter Miami"], ["al nassr", "Al Nassr"], ["saint etienne", "Saint Etienne"],
  ["aston villa", "Aston Villa"], ["leeds united", "Leeds United"],
  ["west ham", "West Ham"], ["tottenham", "Tottenham"], ["liverpool", "Liverpool"],
  ["chelsea", "Chelsea"], ["arsenal", "Arsenal"], ["juventus", "Juventus"],
  ["barcellona", "Barcellona"], ["barcelona", "Barcellona"], ["napoli", "Napoli"],
  ["fiorentina", "Fiorentina"], ["atalanta", "Atalanta"], ["bologna", "Bologna"],
  ["lazio", "Lazio"], ["torino", "Torino"], ["genoa", "Genoa"], ["parma", "Parma"],
  ["venezia", "Venezia FC"], ["como", "Como"], ["ajax", "Ajax"],
  ["eindhoven", "Eindhoven"], ["galatasaray", "Galatasaray"], ["benfica", "Benfica"],
  ["flamengo", "Flamengo"], ["santos", "Santos"], ["valencia", "Valencia"],
  ["argentina", "Argentina"], ["brasil", "Brasile"], ["brazil", "Brasile"],
  ["italia", "Italia"], ["italy", "Italia"], ["france", "Francia"], ["francia", "Francia"],
  ["germany", "Germania"], ["germania", "Germania"], ["spain", "Spagna"], ["spagna", "Spagna"],
  ["portugal", "Portogallo"], ["portogallo", "Portogallo"], ["england", "Inghilterra"],
  ["inghilterra", "Inghilterra"], ["belgium", "Belgio"], ["belgio", "Belgio"],
  ["croatia", "Croazia"], ["croazia", "Croazia"], ["morocco", "Marocco"], ["marocco", "Marocco"],
  ["algeria", "Algeria"], ["tunisia", "Tunisia"], ["senegal", "Senegal"],
  ["nigeria", "Nigeria"], ["ghana", "Ghana"], ["egypt", "Egitto"], ["egitto", "Egitto"],
  ["mexico", "Messico"], ["messico", "Messico"], ["colombia", "Colombia"],
  ["uruguay", "Uruguay"], ["venezuela", "Venezuela"], ["canada", "Canada"],
  ["usa", "USA"], ["japan", "Giappone"], ["giappone", "Giappone"],
  ["norway", "Norvegia"], ["norvegia", "Norvegia"], ["sweden", "Svezia"],
  ["svezia", "Svezia"], ["australia", "Australia"], ["austria", "Austria"],
  ["poland", "Polonia"], ["polonia", "Polonia"], ["turkey", "Turchia"],
  ["turchia", "Turchia"], ["saudi arabia", "Arabia Saudita"], ["arabia saudita", "Arabia Saudita"],
  ["south korea", "Corea del Sud"], ["corea del sud", "Corea del Sud"],
  ["costa d avorio", "Costa d'Avorio"], ["curacao", "Curacao"], ["capo verde", "Capo Verde"],
  ["haiti", "Haiti"], ["giamaica", "Giamaica"], ["jamaica", "Giamaica"],
].sort((a, b) => b[0].length - a[0].length) as Array<[string, string]>;

const CANONICAL_TAGS = [
  ...new Set(TEAM_ALIASES.map(([, canonical]) => canonical)),
  "Kit Calcio", "Kids", "Nazionali", "World Cup 2026", "Serie A", "Premier League",
  "La Liga", "Bundesliga", "Ligue 1", "Home", "Away", "Third", "Goalkeeper",
  "Training", "Pre-Match", "Retro", "Special Edition", "Player Version", "Long Sleeve",
  "Full Kit", "Tracksuit", "2024-25", "2025-26", "2026-27",
];

const canonicalByKey = new Map(CANONICAL_TAGS.map((tag) => [normalizedWords(tag), tag]));
const TAG_ALIASES = new Map<string, string>([
  ["football jersey", "Kit Calcio"], ["football kit", "Kit Calcio"], ["soccer kit", "Kit Calcio"],
  ["kids kit", "Kids"], ["completini bambino", "Kids"], ["completino", "Kids"],
  ["calcio bambino", "Kids"], ["bambino", "Kids"], ["national team", "Nazionali"],
  ["coppa del mondo", "World Cup 2026"], ["fifa", "World Cup 2026"],
  ["spanish league", "La Liga"], ["italy", "Italia"], ["azzurri", "Italia"], ["figc", "Italia"],
  ["spain", "Spagna"], ["milan", "AC Milan"], ["inter milan", "Inter"],
  ["olympique marsiglia", "Marsiglia"], ["valencia cf", "Valencia"],
]);

function canonicalTag(tag: string) {
  const cleaned = cleanWhitespace(tag);
  const key = normalizedWords(cleaned);
  return TAG_ALIASES.get(key) ?? canonicalByKey.get(key) ?? cleaned;
}

function normalizeSeason(start: string, end: string) {
  const startYear = Number(start.length === 2 ? `${Number(start) >= 70 ? "19" : "20"}${start}` : start);
  const endShort = end.slice(-2);
  return `${startYear}-${endShort}`;
}

function inferSeason(title: string) {
  const longRange = title.match(/\b((?:19|20)\d{2})\s*[-/]\s*((?:19|20)?\d{2})\b/);
  if (longRange) return normalizeSeason(longRange[1], longRange[2]);
  const shortRange = title.match(/\b(\d{2})\s*[-/]\s*(\d{2})\b/);
  if (shortRange) return normalizeSeason(shortRange[1], shortRange[2]);
  return null;
}

function standardizeTitle(input: string) {
  let title = cleanWhitespace(input)
    .replace(/\b((?:19|20)\d{2})-(?:19|20)(\d{2})\b/g, "$1/$2")
    .replace(/\b((?:19|20)\d{2})-(\d{2})\b/g, "$1/$2")
    .replace(/\bGK\b/gi, "Goalkeeper")
    .replace(/\b3rd\b/gi, "Third")
    .replace(/\s+Shirt$/i, "");

  const longSeasonFirst = title.match(/^((?:19|20)\d{2}\/\d{2})\s+(.+?)\s+(Home|Away|Third|Goalkeeper)$/i);
  if (longSeasonFirst) title = `${longSeasonFirst[2]} ${titleCaseKitType(longSeasonFirst[3])} ${longSeasonFirst[1]}`;

  const shortSeasonFirst = title.match(/^(\d{2}\/\d{2})\s+(Kit Bambino\s+)?(.+?)\s+(Home|Away|Third|Goalkeeper)$/i);
  if (shortSeasonFirst) {
    title = `${shortSeasonFirst[3]} ${titleCaseKitType(shortSeasonFirst[4])} ${shortSeasonFirst[1]}${shortSeasonFirst[2] ? " – Kids" : ""}`;
  }

  const seasonBeforeType = title.match(/^(.+?)\s+(\d{2}\/\d{2})\s+(Home|Away|Third|Goalkeeper)$/i);
  if (seasonBeforeType) title = `${seasonBeforeType[1]} ${titleCaseKitType(seasonBeforeType[3])} ${seasonBeforeType[2]}`;

  return cleanWhitespace(title);
}

function titleCaseKitType(value: string) {
  const key = value.toLowerCase();
  return key === "goalkeeper" ? "Goalkeeper" : `${key[0].toUpperCase()}${key.slice(1)}`;
}

function inferTags(title: string, categorySlug: string | null, existingTags: string[]) {
  const tags = existingTags.map(canonicalTag);
  const normalizedTitle = ` ${normalizedWords(title)} `;
  const team = TEAM_ALIASES.find(([alias]) => normalizedTitle.includes(` ${alias} `))?.[1];
  if (team) tags.push(team);

  const season = inferSeason(title);
  if (season) tags.push(season);

  if (/\bhome\b/i.test(title)) tags.push("Home");
  if (/\baway\b/i.test(title)) tags.push("Away");
  if (/\b(third|3rd|terza)\b/i.test(title)) tags.push("Third");
  if (/\b(goalkeeper|gk|portiere)\b/i.test(title)) tags.push("Goalkeeper");
  if (/\b(training|allenamento)\b/i.test(title) || categorySlug === "set-training-kit") tags.push("Training");
  if (/\b(pre[ -]?match)\b/i.test(title)) tags.push("Pre-Match");
  if (/\b(long sleeve|manica lunga)\b/i.test(title) || categorySlug === "completi-lunghi") tags.push("Long Sleeve");
  if (/\b(kids?|bambin[oi]|mini[ -]?kit)\b/i.test(title) || categorySlug === "completini-bambino") tags.push("Kids");
  if (/\b(player version|authentic)\b/i.test(title) || categorySlug === "player-version") tags.push("Player Version");
  if (categorySlug === "retro") tags.push("Retro");
  if (categorySlug === "special-edition") tags.push("Special Edition");
  if (categorySlug === "completi-corti" || categorySlug === "completi-lunghi") tags.push("Full Kit");
  if (categorySlug === "tute") tags.push("Tracksuit");

  const categoryTags: Record<string, string> = {
    "serie-a": "Serie A", "premier-league": "Premier League", "la-liga": "La Liga",
    bundesliga: "Bundesliga", "ligue-1": "Ligue 1", nazionali: "Nazionali",
    italia: "Italia", "world-cup-2026": "World Cup 2026",
  };
  if (categorySlug && categoryTags[categorySlug]) tags.push(categoryTags[categorySlug]);

  return [...new Set(tags.map(canonicalTag).filter(Boolean))].slice(0, 30);
}

function normalizeSize(size: string) {
  const cleaned = cleanWhitespace(size);
  const key = cleaned.toLowerCase().replace(/\s+/g, "");
  const map: Record<string, string> = {
    xs: "XS", s: "S", m: "M", l: "L", xl: "XL", xxl: "XXL", "2xl": "XXL",
    xxxl: "XXXL", "3xl": "XXXL", "4xl": "4XL",
  };
  return map[key] ?? cleaned;
}

function normalizeColor(color: string) {
  const cleaned = cleanWhitespace(color);
  return /^(?:image\s*\d+|default)$/i.test(cleaned) ? "Default" : cleaned;
}

function uncategorizedTarget(title: string) {
  if (/corteiz/i.test(title)) return "2tskits-x-corteiz";
  if (/stussy/i.test(title)) return "2tskits-x-stussy";
  if (/^(?:ajax|eindhoven|galatasaray|sporting lisbona)\b/i.test(title)) return "altri-campionati";
  return null;
}

async function main() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { category: { select: { slug: true } }, productVariants: true },
      orderBy: { id: "asc" },
    }),
    prisma.category.findMany({ select: { id: true, slug: true } }),
  ]);
  const categoryIds = new Map(categories.map((category) => [category.slug, category.id]));

  const changes = products.map((product) => {
    const targetSlug = product.categoryId ? null : uncategorizedTarget(product.title);
    const categoryId = targetSlug ? categoryIds.get(targetSlug) ?? null : product.categoryId;
    if (targetSlug && !categoryId) throw new Error(`Missing category: ${targetSlug}`);

    const title = standardizeTitle(product.title);
    const tags = inferTags(title, targetSlug ?? product.category?.slug ?? null, product.tags);
    const isPlaceholder = product.slug === "test" && product.title.trim().toLowerCase() === "test";
    const variants = product.productVariants.map((variant) => ({
      id: variant.id,
      size: normalizeSize(variant.size),
      color: normalizeColor(variant.color),
    }));

    const productChanged = title !== product.title || JSON.stringify(tags) !== JSON.stringify(product.tags)
      || categoryId !== product.categoryId || (isPlaceholder && product.isActive);
    const changedVariants = variants.filter((variant) => {
      const before = product.productVariants.find((item) => item.id === variant.id)!;
      return variant.size !== before.size || variant.color !== before.color;
    });

    return {
      id: product.id,
      slug: product.slug,
      before: {
        title: product.title, tags: product.tags, categoryId: product.categoryId,
        isActive: product.isActive,
        variants: product.productVariants.map(({ id, size, color }) => ({ id, size, color })),
      },
      after: { title, tags, categoryId, isActive: isPlaceholder ? false : product.isActive, variants },
      productChanged,
      changedVariants,
    };
  }).filter((change) => change.productChanged || change.changedVariants.length > 0);

  const summary = {
    mode: APPLY ? "apply" : "dry-run",
    productsScanned: products.length,
    productsChanged: changes.filter((change) => change.productChanged).length,
    titlesChanged: changes.filter((change) => change.before.title !== change.after.title).length,
    tagsChanged: changes.filter((change) => JSON.stringify(change.before.tags) !== JSON.stringify(change.after.tags)).length,
    categoriesAssigned: changes.filter((change) => change.before.categoryId === null && change.after.categoryId !== null).length,
    productsDeactivated: changes.filter((change) => change.before.isActive && !change.after.isActive).length,
    variantsChanged: changes.reduce((count, change) => count + change.changedVariants.length, 0),
    slugsChanged: 0,
  };

  await mkdir(BACKUP_DIR, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outputPath = path.join(BACKUP_DIR, APPLY ? `phase1-backup-${timestamp}.json` : "phase1-preview.json");
  await writeFile(outputPath, JSON.stringify({ generatedAt: new Date().toISOString(), summary, changes }, null, 2));

  if (APPLY) {
    await prisma.$transaction(
      async (tx) => {
        const productRows = changes
          .filter((change) => change.productChanged)
          .map((change) => ({
            id: change.id,
            title: change.after.title,
            tags: change.after.tags,
            category_id: change.after.categoryId,
            is_active: change.after.isActive,
          }));
        const variantRows = changes.flatMap((change) => change.changedVariants);

        if (productRows.length > 0) {
          await tx.$executeRawUnsafe(
            `UPDATE "Product" AS product
             SET "title" = incoming.title,
                 "tags" = ARRAY(SELECT jsonb_array_elements_text(incoming.tags)),
                 "categoryId" = incoming.category_id,
                 "isActive" = incoming.is_active,
                 "updatedAt" = NOW()
             FROM jsonb_to_recordset($1::jsonb)
               AS incoming(id text, title text, tags jsonb, category_id integer, is_active boolean)
             WHERE product.id = incoming.id`,
            JSON.stringify(productRows),
          );
        }

        if (variantRows.length > 0) {
          await tx.$executeRawUnsafe(
            `UPDATE "ProductVariant" AS variant
             SET "size" = incoming.size,
                 "color" = incoming.color,
                 "updatedAt" = NOW()
             FROM jsonb_to_recordset($1::jsonb)
               AS incoming(id text, size text, color text)
             WHERE variant.id = incoming.id`,
            JSON.stringify(variantRows),
          );
        }
      },
      { maxWait: 10_000, timeout: 120_000 },
    );
  }

  console.log(JSON.stringify({ ...summary, report: path.relative(process.cwd(), outputPath) }, null, 2));
  if (!APPLY) console.log("Dry run only. Review the preview, then rerun with --apply.");
}

main()
  .catch((error) => {
    console.error("Catalog cleanup failed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
