// New arrivals from the foot-sport.com "jersey-men-women" collection (Nov 2026):
// 2026, 2026/27 and new special edition shirts only, front + back image when available.
// Products already in the catalog (France/Brazil home & away, most kids kits, ...) were left out.
// Dry run by default; pass --apply to write.
import { config } from "dotenv";
import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";

config();

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const apply = process.argv.includes("--apply");
const SOURCE = "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/";

type Kind = "men" | "women" | "kids";
type Jersey = { title: string; team: string; category: string; kind?: Kind; images: string[] };

const jerseys: Jersey[] = [
  // LIGUE 1
  { title: "LE HAVRE MAGLIA THIRD 2026/27", team: "Le Havre", category: "ligue-1", images: ["Maillot-Le-Havre-Third-Homme-2026-2027-1.jpg", "Maillot-Le-Havre-Third-Homme-2026-2027-2.jpg"] },
  { title: "PSG MAGLIA HOME 2 STELLE 2026/27", team: "PSG", category: "ligue-1", images: ["maillot-psg-2-etoiles-domicile-2026-2027-homme.jpg"] },
  { title: "PSG MAGLIA AWAY 2 STELLE 2026/27", team: "PSG", category: "ligue-1", images: ["Maillot-PSG-Exterieur-2026-2027-2-Etoiles.jpg"] },
  { title: "PSG MAGLIA HOME MANICHE LUNGHE 2026/27", team: "PSG", category: "ligue-1", images: ["maillot-psg-2-etoiles-domicile-manches-longues-homme-2026-2027.jpg", "Maillot-PSG-Domicile-2026-2027-Manches-Longues-2.jpg"] },
  { title: "PSG MAGLIA THIRD MANICHE LUNGHE 2026/27", team: "PSG", category: "ligue-1", images: ["maillot-psg-third-manches-longues-homme-2026-2027.jpg", "maillot-psg-third-manches-longues-homme-2026-2027-2.jpg"] },
  { title: "PSG MAGLIA DONNA AWAY 2026/27", team: "PSG", category: "ligue-1", kind: "women", images: ["Maillot-PSG-Femme-Exterieur-2026-2027-1.jpg", "Maillot-PSG-Femme-Exterieur-2026-2027-2.jpg"] },
  { title: "FC VERSAILLES MAGLIA HOME 2026/27", team: "FC Versailles", category: "ligue-1", images: ["Maillot-FC-Versailles-Homme-Domicile-2026-2027-1.jpg", "Maillot-FC-Versailles-Homme-Domicile-2026-2027-2.jpg"] },
  { title: "FC VERSAILLES MAGLIA AWAY 2026/27", team: "FC Versailles", category: "ligue-1", images: ["Maillot-FC-Versailles-Homme-Exterieur-2026-2027-1.jpg", "Maillot-FC-Versailles-Homme-Exterieur-2026-2027-2.jpg"] },
  { title: "FC VERSAILLES MAGLIA THIRD 2026/27", team: "FC Versailles", category: "ligue-1", images: ["Maillot-FC-Versailles-Homme-Third-2026-2027-1.jpg", "Maillot-FC-Versailles-Homme-Third-2026-2027-2.jpg"] },
  { title: "TOLOSA MAGLIA AWAY 2026/27", team: "Tolosa", category: "ligue-1", images: ["Maillot-Toulouse-Exterieur-Homme-2026-2027-1.jpg", "Maillot-Toulouse-Exterieur-Homme-2026-2027-2.jpg"] },
  { title: "TROYES MAGLIA THIRD 2026/27", team: "Troyes", category: "ligue-1", images: ["Maillot-ES-Troyes-Third-2026-2027-Homme-1.jpg", "Maillot-ES-Troyes-Third-2026-2027-Homme-2.jpg"] },
  { title: "METZ MAGLIA AWAY 2026/27", team: "Metz", category: "ligue-1", images: ["maillot-metz-exterieur-homme-2026-2027-foot-sport.jpg", "maillot-metz-exterieur-homme-2026-2027-foot-sport-2.jpg"] },
  { title: "NANTES MAGLIA THIRD ROSA 2026/27", team: "Nantes", category: "ligue-1", images: ["maillot-fc-nantes-third-rose-homme-2026-2027.jpg"] },

  // PREMIER LEAGUE
  { title: "ASTON VILLA MAGLIA AWAY MANICHE LUNGHE 2026/27", team: "Aston Villa", category: "premier-league", images: ["maillot-aston-villa-exterieur-homme-2026-2027-manches-longues-foot-sport.jpg", "maillot-aston-villa-exterieur-homme-2026-2027-manches-longues-foot-sport-2.jpg"] },
  { title: "MANCHESTER CITY MAGLIA AWAY MANICHE LUNGHE 2026/27", team: "Manchester City", category: "premier-league", images: ["Maillot-Manchester-City-Manches-Longues-Homme-Exterieur-2026-2027-1.jpg", "Maillot-Manchester-City-Manches-Longues-Homme-Exterieur-2026-2027-2.jpg"] },

  // SERIE A
  { title: "AS ROMA MAGLIA HOME MANICHE LUNGHE 2026/27", team: "AS Roma", category: "serie-a", images: ["Maillot-AS-Roma-Domicile-Homme-2026-2027-Manches-Longues-1.jpg", "Maillot-AS-Roma-Domicile-Homme-2026-2027-Manches-Longues-2.jpg"] },
  { title: "BOLOGNA MAGLIA AWAY 2026/27", team: "Bologna", category: "serie-a", images: ["Maillot-Bologne-FC-Exterieur-2026-2027-1.webp", "Maillot-Bologne-FC-Exterieur-2026-2027-2.webp"] },

  // LA LIGA
  { title: "REAL SOCIEDAD MAGLIA AWAY 2026/27", team: "Real Sociedad", category: "la-liga", images: ["maillot-real-sociedad-bleu-polo-navy-homme-2026-2027-foot-sport.jpg", "maillot-real-sociedad-bleu-polo-navy-homme-2026-2027-foot-sport-2.jpg"] },

  // ALTRI CAMPIONATI
  { title: "FEYENOORD MAGLIA PORTIERE ROSA 2026/27", team: "Feyenoord", category: "altri-campionati", images: ["maillot-feyenoord-gardien-rose-homme-2026-2027.jpg", "maillot-feyenoord-gardien-rose-homme-2026-2027-2.jpg"] },
  { title: "INTER MIAMI MAGLIA AWAY BLACKOUT 2027/28", team: "Inter Miami", category: "altri-campionati", images: ["Maillot-Inter-Miami-Exterieur-Homme-2027-2028-Blackout-1.jpg", "Maillot-Inter-Miami-Exterieur-Homme-2027-2028-Blackout-2.jpg"] },
  { title: "ST. LOUIS CITY MAGLIA AWAY 2026/27", team: "St. Louis City", category: "altri-campionati", images: ["Maillot-St.-Louis-City-Exterieur-Homme-2026-2027-1.jpg", "Maillot-St.-Louis-City-Exterieur-Homme-2026-2027-2.jpg"] },

  // NAZIONALI
  { title: "GERMANIA MAGLIA THIRD MANICHE LUNGHE 2026/27", team: "Germania", category: "nazionali", images: ["Maillot-Allemagne-Manches-Longues-Homme-Third-2026-2027-1.jpg", "Maillot-Allemagne-Manches-Longues-Homme-Third-2026-2027-2.jpg"] },
  { title: "COSTA D'AVORIO MAGLIA PRE-PARTITA 2026/27", team: "Costa d'Avorio", category: "nazionali", images: ["maillot-orange-cote-divoire-pre-match-homme-2026-2027.jpg", "maillot-orange-cote-divoire-pre-match-homme-2026-2027-2.jpg"] },

  // WORLD CUP 2026
  { title: "MAGLIA MONDIALI BRASILE CASA MANICHE LUNGHE 2026", team: "Brasile", category: "world-cup-2026", images: ["maillot-bresil-manches-longues-coupe-du-monde-2026-homme.jpg", "maillot-bresil-manches-longues-coupe-du-monde-2026-homme-2.jpg"] },
  { title: "MAGLIA BRASILE DONNA TRASFERTA 2026/27", team: "Brasile", category: "world-cup-2026", kind: "women", images: ["Maillot-Bresil-Exterieur-2026-2027-1.jpg", "Maillot-Bresil-Exterieur-2026-2027-Femme-2.jpg"] },
  { title: "MAGLIA FRANCIA DONNA CASA MONDIALI 2026", team: "Francia", category: "world-cup-2026", kind: "women", images: ["Maillot-Equipe-de-France-Domicile-Coupe-du-Monde-2026-1_9b1ca233-c53b-46d8-afb9-fc4ce9804486.jpg", "Maillot-Equipe-de-France-Domicile-Coupe-du-Monde-2026-2_6c8759b6-0954-4e94-a459-0bb41284968d.jpg"] },
  { title: "MAGLIA FRANCIA DONNA TRASFERTA VERDE MONDIALI 2026", team: "Francia", category: "world-cup-2026", kind: "women", images: ["Maillot-Femme-Equipe-de-France-Vert-Coupe-du-Monde-2026-1_cb30612c-5fbf-4235-92e6-f2aafc108166.jpg", "Maillot-Femme-Equipe-de-France-Vert-Coupe-du-Monde-2026-2_cfbcfb53-e351-4b20-9add-b849b39fa594.jpg"] },
  { title: "MAGLIA MONDIALI FRANCIA CASA MANICHE LUNGHE 2026", team: "Francia", category: "world-cup-2026", images: ["maillot-france-manches-longues-domicile-bleu-coupe-du-monde-2026-homme-foot-sport.jpg"] },
  { title: "MAGLIA MONDIALI FRANCIA TRASFERTA VERDE MANICHE LUNGHE 2026", team: "Francia", category: "world-cup-2026", images: ["maillot-france-manches-longues-exterieur-vert-coupe-du-monde-2026-homme-foot-sport.jpg", "maillot-france-manches-longues-exterieur-vert-coupe-du-monde-2026-homme-foot-sport-4.jpg"] },
  { title: "MAGLIA MONDIALI FRANCIA PORTIERE VERDE 2026", team: "Francia", category: "world-cup-2026", images: ["maillot-france-vert-gardien-coupe-du-monde-2026-homme-2.jpg"] },
  { title: "MAGLIA MONDIALI FRANCIA PORTIERE NERA 2026", team: "Francia", category: "world-cup-2026", images: ["Maillot-Equipe-de-France-Gardien-Coupe-du-Monde-2026-Noir-1.jpg", "Maillot-Equipe-de-France-Gardien-Coupe-du-Monde-2026-Noir-2.jpg"] },
  { title: "MAGLIA MONDIALI FRANCIA PORTIERE ROSA 2026", team: "Francia", category: "world-cup-2026", images: ["Maillot-Equipe-de-France-Gardien-Coupe-du-Monde-2026-Rose-1.jpg", "Maillot-Equipe-de-France-Gardien-Coupe-du-Monde-2026-Rose-2.jpg"] },
  { title: "MAGLIA MONDIALI FRANCIA PORTIERE HOLLYWOOD ARANCIONE 2026", team: "Francia", category: "world-cup-2026", images: ["maillot-france-gardien-orange-hollywood-coupe-du-monde-2026-homme-manche-courte.jpg", "maillot-france-gardien-orange-hollywood-coupe-du-monde-2026-homme-manche-courte-2.jpg"] },
  { title: "MAGLIA MONDIALI FRANCIA PORTIERE HOLLYWOOD MANICHE LUNGHE 2026", team: "Francia", category: "world-cup-2026", images: ["maillot-de-gardien-de-but-manches-longues-france-2026-homme.jpg", "maillot-de-gardien-de-but-manches-longues-france-2026-homme-2.jpg"] },

  // SPECIAL EDITION
  { title: "PORTOGALLO MAGLIA EDIZIONE SPECIALE EUSEBIO PANTERA NEGRA 2026/27", team: "Portogallo", category: "special-edition", images: ["Maillot-Portugal-2026-2027-Edition-Speciale-Eusebio-Pantera-Negra-Homme-1.jpg", "Maillot-Portugal-2026-2027-Edition-Speciale-Eusebio-Pantera-Negra-Homme-2.jpg"] },
  { title: "PORTOGALLO MAGLIA EDIZIONE SPECIALE CR7 2026/27", team: "Portogallo", category: "special-edition", images: ["Maillot-Portugal-Homme-CR7-Edition-Speciale-2026-2027-1.jpg", "Maillot-Portugal-Homme-CR7-Edition-Speciale-2026-2027-2.jpg"] },
  { title: "PSG MAGLIA EDIZIONE SPECIALE BIANCA 2026/27", team: "PSG", category: "special-edition", images: ["maillot-psg-speciale-2026-2027-homme-blanc.jpg", "maillot-psg-speciale-2026-2027-homme-blanc-2.jpg"] },
  { title: "SSC NAPOLI MAGLIA HALLOWEEN ROSSA 2026/27", team: "Napoli", category: "special-edition", images: ["Maillot-Naples-Halloween-2026-2027-Rouge-1.jpg", "Maillot-Naples-Halloween-2026-2027-Rouge-2.jpg"] },
  { title: "SSC NAPOLI MAGLIA HALLOWEEN 2026/27", team: "Napoli", category: "special-edition", images: ["Maillot-Naples-Halloween-2026-2027-1.jpg", "Maillot-Naples-Halloween-2026-2027-2.jpg"] },
  { title: "MARSIGLIA MAGLIA EDIZIONE SPECIALE OTTOBRE ROSA 2026/27", team: "Marsiglia", category: "special-edition", images: ["Maillot-OM-Marseille-Edition-Speciale-Octobre-Rose-2026-2027-1.png", "Maillot-OM-Marseille-Edition-Speciale-Octobre-Rose-2026-2027-2.png"] },
  { title: "MARSIGLIA MAGLIA EDIZIONE SPECIALE CONCEPT ROSSA 2025/26", team: "Marsiglia", category: "special-edition", images: ["Maillot-OM-Marseille-Edition-Speciale-Rouge-Concept-2025-2026-1.jpg", "Maillot-OM-Marseille-Edition-Speciale-Rouge-Concept-2025-2026-2.jpg"] },
  { title: "MARSIGLIA MAGLIA EDIZIONE SPECIALE CONCEPT VERDE 2025/26", team: "Marsiglia", category: "special-edition", images: ["Maillot-OM-Marseille-Edition-Speciale-Vert-Concept-2025-2026-1.jpg", "Maillot-OM-Marseille-Edition-Speciale-Vert-Concept-2025-2026-2.jpg"] },
  { title: "FRANCIA MAGLIA PRE-PARTITA JACQUEMUS 2026", team: "Francia", category: "special-edition", images: ["Maillot-Equipe-de-France-Pre-Match-Jacquemus-1.jpg", "Maillot-Equipe-de-France-Pre-Match-Jacquemus-2.jpg"] },
  { title: "FC PALESTINA X THABET MAGLIA EDIZIONE SPECIALE ROSSA 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-x-Thabet-Edition-Speciale-Homme-2025-2026-Rouge-1.jpg", "Maillot-FC-Palestina-x-Thabet-Edition-Speciale-Homme-2025-2026-Rouge-2.jpg"] },
  { title: "FC PALESTINA MAGLIA EDIZIONE SPECIALE NERA ROSA V2 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Noir-Rose-V2-1.jpg", "Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Noir-Rose-V2-2.jpg"] },
  { title: "FC PALESTINA MAGLIA EDIZIONE SPECIALE NERA ROSA 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Noir-Rose-1.jpg", "Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Noir-Rose-2.jpg"] },
  { title: "FC PALESTINA MAGLIA EDIZIONE SPECIALE VERDE 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Vert-1.jpg", "Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Vert-2.jpg"] },
  { title: "FC PALESTINA MAGLIA EDIZIONE SPECIALE ROSA 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Rose-1.jpg", "Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Rose-2.jpg"] },
  { title: "FC PALESTINA MAGLIA EDIZIONE SPECIALE BIANCA V2 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Blanc-V2-1.jpg", "Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-Blanc-V2-2.jpg"] },
  { title: "FC PALESTINA MAGLIA EDIZIONE SPECIALE BIANCA 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-1.jpg", "Maillot-FC-Palestina-Edition-Speciale-Homme-2025-2026-2.jpg"] },
  { title: "FC PALESTINA MAGLIA SUPPORTER MANICHE LUNGHE 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-Supporter-Edition-Homme-2025-2026-Manches-Longues-1.jpg", "Maillot-FC-Palestina-Supporter-Edition-Homme-2025-2026-Manches-Longues-2.jpg"] },
  { title: "FC PALESTINA MAGLIA SUPPORTER BIANCA 2025/26", team: "FC Palestina", category: "special-edition", images: ["Maillot-FC-Palestina-Supporter-Edition-Homme-2025-2026-Blanc-1.jpg", "Maillot-FC-Palestina-Supporter-Edition-Homme-2025-2026-Blanc-2.jpg"] },

  // COMPLETINI BAMBINO
  { title: "PSG COMPLETINO BAMBINO THIRD 2026/27", team: "PSG", category: "completini-bambino", kind: "kids", images: ["Maillot-Kit-Enfant-PSG-Third-2026-2027.jpg"] },
  { title: "FRANCIA COMPLETINO BAMBINO PRE-PARTITA JACQUEMUS 2026", team: "Francia", category: "completini-bambino", kind: "kids", images: ["Maillot-Kit-Enfant-Equipe-de-France-Pre-Match-Jacquemus_1.jpg", "Maillot-Equipe-de-France-Pre-Match-Jacquemus-2-1.jpg"] },
  { title: "FRANCIA COMPLETINO BAMBINO PORTIERE NERO COPPA DEL MONDO 2026", team: "Francia", category: "completini-bambino", kind: "kids", images: ["maillot-france-gardien-kit-enfant-noir-coupe-du-monde-2026.jpg"] },
  { title: "FC PALESTINA COMPLETINO BAMBINO EDIZIONE SPECIALE 2025/26", team: "FC Palestina", category: "completini-bambino", kind: "kids", images: ["Maillot-Kit-Enfant-FC-Palestina-Edition-Speciale-2025-2026-1.jpg", "Maillot-Kit-Enfant-FC-Palestina-Edition-Speciale-2025-2026-2.jpg"] },
];

// Prices must exist in the Shopify price variant map (src/lib/shopify.ts); these match the rest of each category.
const PRICING: Record<Kind, { price: string; discountedPrice: string; sizes: string[] }> = {
  men: { price: "34.99", discountedPrice: "29.99", sizes: ["S", "M", "L", "XL", "XXL"] },
  women: { price: "34.99", discountedPrice: "29.99", sizes: ["XS", "S", "M", "L", "XL"] },
  kids: { price: "49.99", discountedPrice: "44.99", sizes: ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"] },
};

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function upload(file: string, slug: string, side: string) {
  const publicId = `2tskits/new-arrivals-2026-27/${slug}-${side}`;
  try {
    const existing = await cloudinary.api.resource(publicId);
    return existing.secure_url as string;
  } catch {
    const uploaded = await cloudinary.uploader.upload(SOURCE + file, { public_id: publicId, overwrite: false, resource_type: "image" });
    return uploaded.secure_url;
  }
}

function description(j: Jersey) {
  const what = j.kind === "kids" ? "Completino bambino (maglia e pantaloncini)" : "Maglia";
  return `${what} ${j.team}: ${j.title.toLowerCase()}. Nuovo arrivo della collezione 2026/27, tessuto traspirante e stampa curata in ogni dettaglio.`;
}

async function main() {
  const categories = new Map((await prisma.category.findMany()).map((c) => [c.slug, c.id]));
  const missing = [...new Set(jerseys.map((j) => j.category))].filter((slug) => !categories.has(slug));
  if (missing.length) throw new Error(`Missing categories: ${missing.join(", ")}`);

  let created = 0;
  let skipped = 0;
  for (const j of jerseys) {
    const slug = slugify(j.title);
    if (await prisma.product.findUnique({ where: { slug } })) {
      console.log(`Skip (exists): ${j.title}`);
      skipped++;
      continue;
    }
    if (!apply) {
      console.log(`Would create [${j.category}] ${j.title} (${j.images.length} img)`);
      continue;
    }
    const { price, discountedPrice, sizes } = PRICING[j.kind ?? "men"];
    const urls = [];
    for (const [i, file] of j.images.entries()) urls.push(await upload(file, slug, i === 0 ? "front" : "back"));
    await prisma.product.create({ data: {
      title: j.title,
      slug,
      shortDescription: `${j.kind === "kids" ? "Completino" : "Maglia"} ${j.team} - nuovo arrivo`,
      description: description(j),
      price: new Prisma.Decimal(price),
      discountedPrice: new Prisma.Decimal(discountedPrice),
      quantity: 100,
      isActive: true,
      tags: [j.team, "Nuovi Arrivi", j.category === "special-edition" ? "Special Edition" : "2026-27", "Football Jersey"],
      categoryId: categories.get(j.category)!,
      productImages: { create: urls.map((url, order) => ({ url, alt: `${j.title}${order === 0 ? "" : " - retro"}`, order })) },
      productVariants: { create: sizes.map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
    }});
    created++;
    console.log(`[${created}] Created [${j.category}] ${j.title}`);
  }
  console.log(JSON.stringify({ total: jerseys.length, created, skipped, apply }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
