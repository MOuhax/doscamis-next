// Serie A 2026/27 shirts from calcioitalia.com/it_IT/taxons/serie-a-maglie-2026-27 (pages 1-4, Nov 2026)
// that were not in the catalog yet. Everything else on the listing already exists (incl. inactive ones);
// the Roma 3rd is the same design as our Roma UCL Third, and Real Madrid / Chelsea are not Serie A.
// Front + back image when available. Dry run by default; pass --apply to write.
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
const SOURCE = "https://calcioitalia.com/media/image/";

type Jersey = { title: string; team: string; type: "Home" | "Away" | "Third"; images: string[] };

const jerseys: Jersey[] = [
  { title: "AS ROMA MAGLIA MALEN HOME 2026/27", team: "AS Roma", type: "Home", images: ["06/60/efd64d5a3fb04f7289adc3a94392.jpeg"] },
  { title: "AS ROMA MAGLIA DYBALA AWAY 2026/27", team: "AS Roma", type: "Away", images: ["a1/49/22081f38372a543d8c3d9edb1086.jpeg"] },
  { title: "AS ROMA MAGLIA MALEN AWAY 2026/27", team: "AS Roma", type: "Away", images: ["1a/a8/368caf656035cfacf40469dbe2b8.jpeg"] },
  { title: "UDINESE MAGLIA HOME 2026/27", team: "Udinese", type: "Home", images: ["19/da/3445c144ca4ac489f945c9238ae8.jpeg", "ba/6b/a1d686283b136bf452e6c9891cea.jpeg"] },
  { title: "VENEZIA FC MAGLIA THIRD ROSSA 2026/27", team: "Venezia FC", type: "Third", images: ["d9/23/4f818829006d5568b8e8b462b426.jpeg", "f0/4f/77e2a3335dd24a25a381f484b972.jpeg"] },
  { title: "CAGLIARI MAGLIA HOME 2026/27", team: "Cagliari", type: "Home", images: ["49/e3/636d33e7c841493264e9a54c4df9.png", "4e/36/4e8bb1ca813ec035d5523afa9532.png"] },
  { title: "FIORENTINA MAGLIA MASTANTUONO HOME 2026/27", team: "Fiorentina", type: "Home", images: ["5e/06/0e01cdadb74c9a707637aecf7dc0.jpeg"] },
  { title: "ATALANTA MAGLIA GAETANO HOME 2026/27", team: "Atalanta", type: "Home", images: ["02/96/560163bd14d5b643edade25ce992.jpeg"] },
  { title: "ATALANTA MAGLIA RASPADORI HOME 2026/27", team: "Atalanta", type: "Home", images: ["9c/30/548b89da03fceeeed400389e0668.jpeg"] },
  { title: "AC MILAN MAGLIA CISSE HOME 2026/27", team: "Milan", type: "Home", images: ["d0/6e/0caab00901e2b23317e73f4f04db.jpeg"] },
  { title: "AC MILAN MAGLIA MOREIRA HOME 2026/27", team: "Milan", type: "Home", images: ["a4/77/ccd020d4a6105788337309053631.jpeg"] },
  { title: "COMO MAGLIA THIRD 2026/27", team: "Como", type: "Third", images: ["5a/c9/d3d89eaac2b92ebac648e3195be5.jpeg", "e3/bb/1d380dda405916bb0114663157f4.webp"] },
  { title: "FIORENTINA MAGLIA THIRD 2026/27", team: "Fiorentina", type: "Third", images: ["4f/56/894289640cdd87d4560ca9e9e062.jpeg", "10/ab/5deed986b7858244ea0166ff61d7.jpeg"] },
  { title: "ATALANTA MAGLIA THIRD 2026/27", team: "Atalanta", type: "Third", images: ["91/ad/4a985205fe870ac20f9311f690ad.jpeg", "c9/36/6ceaf8e3f64d2c4b03871d5fe7f2.jpeg"] },
  { title: "FROSINONE MAGLIA HOME 2026/27", team: "Frosinone", type: "Home", images: ["c6/00/a30db72a0192c007bec7f8c64e21.jpeg", "e1/9c/bf85cedc3cb71a38350d2570403a.jpeg"] },
  { title: "FROSINONE MAGLIA RAIMONDO HOME 2026/27", team: "Frosinone", type: "Home", images: ["f7/fa/383bf0563a22915ab6f5c3520540.jpeg"] },
];

// Same price and sizes as the rest of the Serie A 2026/27 shirts.
const PRICE = "34.99";
const DISCOUNTED_PRICE = "29.99";
const SIZES = ["S", "M", "L", "XL", "XXL"];

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function upload(file: string, slug: string, side: string) {
  const publicId = `2tskits/serie-a-2026-27/${slug}-${side}`;
  try {
    const existing = await cloudinary.api.resource(publicId);
    return existing.secure_url as string;
  } catch {
    const uploaded = await cloudinary.uploader.upload(SOURCE + file, { public_id: publicId, overwrite: false, resource_type: "image" });
    return uploaded.secure_url;
  }
}

async function main() {
  const category = await prisma.category.findUnique({ where: { slug: "serie-a" } });
  if (!category) throw new Error("Missing category: serie-a");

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
      console.log(`Would create ${j.title} -> ${slug} (${j.images.length} img)`);
      continue;
    }
    const urls = [];
    for (const [i, file] of j.images.entries()) urls.push(await upload(file, slug, i === 0 ? "front" : "back"));
    await prisma.product.create({ data: {
      title: j.title,
      slug,
      shortDescription: `Maglia ${j.team} ${j.type.toLowerCase()} - Serie A 2026/27`,
      description: `Maglia ${j.team} per la stagione di Serie A 2026/27: ${j.title.toLowerCase()}. Tessuto traspirante e stampa curata in ogni dettaglio.`,
      price: new Prisma.Decimal(PRICE),
      discountedPrice: new Prisma.Decimal(DISCOUNTED_PRICE),
      quantity: 100,
      isActive: true,
      tags: ["Serie A", "2026-27", j.team, "Kit Calcio", j.type, "Nuovi Arrivi"],
      categoryId: category.id,
      productImages: { create: urls.map((url, order) => ({ url, alt: `${j.title}${order === 0 ? "" : " - retro"}`, order })) },
      productVariants: { create: SIZES.map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
    }});
    created++;
    console.log(`[${created}] Created ${j.title}`);
  }
  console.log(JSON.stringify({ total: jerseys.length, created, skipped, apply }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
