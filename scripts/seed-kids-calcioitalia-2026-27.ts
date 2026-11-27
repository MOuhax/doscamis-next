// Kids shirts and kids kits 2026/27 from calcioitalia.com/it_IT/taxons/bambino (pages 1-9, Nov 2026)
// that were not in the catalog yet. Skipped: player-name shirts, tracksuits/hoodies/jackets/t-shirts,
// age-specific duplicates (neonato, minikit 2-6 / 3-8 anni, piccolo) and anything we already sell
// (kids kits in completini-bambino, Youth jerseys for Inter/Milan/Roma/Juventus).
// First image only. Shirts use the Youth jersey price, kits the kids kit price.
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
const SOURCE = "https://calcioitalia.com/media/image/";

type Item = { title: string; team: string; kind: "shirt" | "kit"; type: string; image: string };

const items: Item[] = [
  { title: "REAL MADRID MAGLIA BAMBINO AWAY 2026/27", team: "Real Madrid", kind: "shirt", type: "Away", image: "78/b0/1a624eb27ec1b27ef3755e715e3c.jpeg" },
  { title: "NORVEGIA MAGLIA BAMBINO HOME 2026/27", team: "Norvegia", kind: "shirt", type: "Home", image: "c8/c4/a7b22c337bc542c320b48b5200b0.jpeg" },
  { title: "CROAZIA MAGLIA BAMBINO HOME 2026/27", team: "Croazia", kind: "shirt", type: "Home", image: "6a/fe/bb145ce6bc218ba7eadab307cb8a.jpeg" },
  { title: "ARSENAL MAGLIA BAMBINO THIRD 2026/27", team: "Arsenal", kind: "shirt", type: "Third", image: "e5/fd/0fb6856cf7b085da5aa401672ada.jpeg" },
  { title: "ARSENAL COMPLETINO BAMBINO THIRD 2026/27", team: "Arsenal", kind: "kit", type: "Third", image: "e0/1d/c40716b3d56727975cd7110737ad.jpeg" },
  { title: "BAYERN MONACO COMPLETINO BAMBINO HOME 2026/27", team: "Bayern Monaco", kind: "kit", type: "Home", image: "f6/24/1e0ccca3626a3b08417d9e5bcd99.jpeg" },
  { title: "LIVERPOOL COMPLETINO BAMBINO THIRD 2026/27", team: "Liverpool", kind: "kit", type: "Third", image: "d0/4f/065647b2802cb232173147189f57.jpeg" },
  { title: "LIVERPOOL MAGLIA BAMBINO THIRD 2026/27", team: "Liverpool", kind: "shirt", type: "Third", image: "8f/55/5628ed5599ac9b25962aece914af.jpeg" },
  { title: "WEST HAM MAGLIA BAMBINO HOME 2026/27", team: "West Ham", kind: "shirt", type: "Home", image: "96/ce/0db0b5d54aa540003a34965e3406.jpeg" },
  { title: "UDINESE MAGLIA BAMBINO HOME 2026/27", team: "Udinese", kind: "shirt", type: "Home", image: "d2/74/84a3ddd9092b007ed2699171e75f.jpeg" },
  { title: "BARCELLONA COMPLETINO BAMBINO THIRD 2026/27", team: "Barcellona", kind: "kit", type: "Third", image: "00/22/4d8d04d7fda2062b373ca21383e2.jpeg" },
  { title: "INTER MILAN COMPLETINO BAMBINO AWAY 2026/27", team: "Inter", kind: "kit", type: "Away", image: "4a/ae/edb6c9202a057b5d455e8e5d387d.jpeg" },
  { title: "BARCELLONA MAGLIA BAMBINO AWAY 2026/27", team: "Barcellona", kind: "shirt", type: "Away", image: "6b/5c/6eb71fe056ae7cb40e00fbaf5bbe.jpeg" },
  { title: "CHELSEA MAGLIA BAMBINO THIRD NERA 2026/27", team: "Chelsea", kind: "shirt", type: "Third", image: "b6/5e/9096fe84ee12a17c5348c0ca9baf.jpeg" },
  { title: "PSG MAGLIA BAMBINO HOME 2026/27", team: "PSG", kind: "shirt", type: "Home", image: "0c/cf/5b1cb45f5c499569f6cd492275e9.jpeg" },
  { title: "BARCELLONA MAGLIA BAMBINO THIRD 2026/27", team: "Barcellona", kind: "shirt", type: "Third", image: "e2/15/7e8a3a30e632e428cefc715a48dc.jpeg" },
  { title: "CHELSEA MAGLIA BAMBINO THIRD 2026/27", team: "Chelsea", kind: "shirt", type: "Third", image: "bb/98/b62aaae22368e7bc55fe365ab129.jpeg" },
  { title: "BAYERN MONACO MAGLIA BAMBINO THIRD 2026/27", team: "Bayern Monaco", kind: "shirt", type: "Third", image: "7e/5c/f22bfd8548c0fff8f1c46ed09e6c.jpeg" },
  { title: "MANCHESTER CITY MAGLIA BAMBINO THIRD 2026/27", team: "Manchester City", kind: "shirt", type: "Third", image: "b1/e2/6d69c78190f272786c8a49add5c2.jpeg" },
  { title: "CLUB AMERICA MAGLIA BAMBINO AWAY 2026/27", team: "Club America", kind: "shirt", type: "Away", image: "a7/2b/6f5f00dfcf63b3aa0e0aee7d4f48.jpeg" },
  { title: "REAL MADRID COMPLETINO BAMBINO THIRD 2026/27", team: "Real Madrid", kind: "kit", type: "Third", image: "24/17/f11f4cbc6469bc668dc224b1d9d4.jpeg" },
  { title: "REAL MADRID MAGLIA BAMBINO THIRD 2026/27", team: "Real Madrid", kind: "shirt", type: "Third", image: "28/50/169e9f06ec3257ca3a1c76871988.jpeg" },
  { title: "COMO MAGLIA BAMBINO HOME 2026/27", team: "Como", kind: "shirt", type: "Home", image: "c1/2a/f860df9c859d0a3b1d657d7563c7.jpeg" },
  { title: "MANCHESTER UNITED MAGLIA BAMBINO THIRD 2026/27", team: "Manchester United", kind: "shirt", type: "Third", image: "0e/9d/afb74b686b4e72d98fc2114b38cb.jpeg" },
  { title: "AC MILAN COMPLETINO BAMBINO THIRD 2026/27", team: "Milan", kind: "kit", type: "Third", image: "87/08/b1513054837f0999fb4ddf2e7293.jpeg" },
  { title: "JUVENTUS COMPLETINO BAMBINO THIRD 2026/27", team: "Juventus", kind: "kit", type: "Third", image: "f7/45/de9bd039a72d876bffab55ec9118.jpeg" },
  { title: "LIVERPOOL COMPLETINO BAMBINO AWAY 2026/27", team: "Liverpool", kind: "kit", type: "Away", image: "c4/e7/f73fa773795f6898e2461bd4e273.jpeg" },
  { title: "LIVERPOOL MAGLIA BAMBINO AWAY 2026/27", team: "Liverpool", kind: "shirt", type: "Away", image: "38/6c/cff473f329761f860232be0123a3.jpeg" },
  { title: "MANCHESTER UNITED COMPLETINO BAMBINO AWAY 2026/27", team: "Manchester United", kind: "kit", type: "Away", image: "49/9d/6de10956e97b69ebe3fba2ed0c50.jpeg" },
  { title: "MANCHESTER UNITED MAGLIA BAMBINO AWAY 2026/27", team: "Manchester United", kind: "shirt", type: "Away", image: "a3/01/da8294708c1876a3e8ad53367ddc.jpeg" },
  { title: "MANCHESTER CITY MAGLIA BAMBINO AWAY NERA 2026/27", team: "Manchester City", kind: "shirt", type: "Away", image: "40/26/7bb2fe076199f13fcd283735a521.jpeg" },
  { title: "PALERMO MAGLIA BAMBINO HOME 2026/27", team: "Palermo", kind: "shirt", type: "Home", image: "77/9c/26c09e2213ff9fee480188b958b2.jpeg" },
  { title: "ATLETICO MADRID MAGLIA BAMBINO HOME 2026/27", team: "Atletico Madrid", kind: "shirt", type: "Home", image: "80/af/c3c7bb8aaaec620830c1a6887117.jpeg" },
  { title: "TOTTENHAM MAGLIA BAMBINO HOME 2026/27", team: "Tottenham", kind: "shirt", type: "Home", image: "4f/e0/09fbe5fb5277ca5c2e39ee3e4fef.jpeg" },
  { title: "BARCELLONA COMPLETINO BAMBINO HOME 2026/27", team: "Barcellona", kind: "kit", type: "Home", image: "2d/b7/fddb68fbad08cf589737f80ad87d.jpeg" },
  { title: "BARCELLONA MAGLIA BAMBINO HOME 2026/27", team: "Barcellona", kind: "shirt", type: "Home", image: "db/fb/147352096f5af75cdd0259630e86.jpeg" },
  { title: "SS LAZIO MAGLIA BAMBINO AWAY 2026/27", team: "Lazio", kind: "shirt", type: "Away", image: "5b/77/4a1ac700fa8919bb574834a92f32.jpeg" },
  { title: "CHELSEA MAGLIA BAMBINO HOME 2026/27", team: "Chelsea", kind: "shirt", type: "Home", image: "bb/3b/fb24bf6d2b60833fc5478ccdfdc3.jpeg" },
  { title: "INTER MILAN MAGLIA BAMBINO PORTIERE 2026/27", team: "Inter", kind: "shirt", type: "Portiere", image: "64/de/1d4806333a1e378f318457764a7c.jpeg" },
  { title: "ARSENAL COMPLETINO BAMBINO AWAY 2026/27", team: "Arsenal", kind: "kit", type: "Away", image: "c2/0a/33727c6ea8fcc74d25e2da02ae9f.jpeg" },
  { title: "ARSENAL MAGLIA BAMBINO AWAY 2026/27", team: "Arsenal", kind: "shirt", type: "Away", image: "1a/02/c40a4d85f9265e9f7328c83e0cd8.jpeg" },
  { title: "REAL MADRID COMPLETINO BAMBINO AWAY 2026/27", team: "Real Madrid", kind: "kit", type: "Away", image: "68/38/7c0a2891a119f81ddd7bc5dd79b8.jpeg" },
  { title: "REAL MADRID MAGLIA BAMBINO PORTIERE 2026/27", team: "Real Madrid", kind: "shirt", type: "Portiere", image: "7a/70/22438978c763c6c2c413744b664e.jpeg" },
  { title: "SS LAZIO COMPLETINO BAMBINO AWAY 2026/27", team: "Lazio", kind: "kit", type: "Away", image: "85/cc/8c17cf0fb75d7bcc19c04541c4d5.jpeg" },
  { title: "ATALANTA MAGLIA BAMBINO HOME 2026/27", team: "Atalanta", kind: "shirt", type: "Home", image: "3d/97/1fe03dbd3c178a614e3fd7488f5c.jpeg" },
  { title: "AC MILAN COMPLETINO BAMBINO AWAY 2026/27", team: "Milan", kind: "kit", type: "Away", image: "d9/63/1f064ed2db6f0df1ab452c55408f.jpeg" },
  { title: "JUVENTUS COMPLETINO BAMBINO AWAY 2026/27", team: "Juventus", kind: "kit", type: "Away", image: "43/24/1ee50c8b8bc93fa0ded111527bf0.jpeg" },
  { title: "AJAX MAGLIA BAMBINO HOME 2026/27", team: "Ajax", kind: "shirt", type: "Home", image: "88/9f/b5e06a0a6efaee08d388b76bda4c.jpeg" },
  { title: "TORINO FC MAGLIA BAMBINO HOME 2026/27", team: "Torino", kind: "shirt", type: "Home", image: "6b/32/cd1636791f71f3547eb325ab7090.jpeg" },
  { title: "SS LAZIO COMPLETINO BAMBINO THIRD 2026/27", team: "Lazio", kind: "kit", type: "Third", image: "a2/ae/d9defbfe69849d3a71c925131b02.jpeg" },
  { title: "SS LAZIO MAGLIA BAMBINO THIRD 2026/27", team: "Lazio", kind: "shirt", type: "Third", image: "d7/b4/2dc56641ca43c5eec0afcbe9bdcf.jpeg" },
  { title: "SS LAZIO MAGLIA BAMBINO HOME 2026/27", team: "Lazio", kind: "shirt", type: "Home", image: "08/c1/bffe979537af2be658a140b3ebd7.jpeg" },
  { title: "BAYERN MONACO MAGLIA BAMBINO HOME 2026/27", team: "Bayern Monaco", kind: "shirt", type: "Home", image: "d5/04/ae621499d353f72da7d5d1ac4201.jpeg" },
  { title: "PARMA MAGLIA BAMBINO HOME 2026/27", team: "Parma", kind: "shirt", type: "Home", image: "22/7b/62f0d3ddad4e9b02373638094cab.jpeg" },
  { title: "BOLOGNA MAGLIA BAMBINO HOME 2026/27", team: "Bologna", kind: "shirt", type: "Home", image: "14/b4/86572db4bc0ab4a24d6c5fee72f8.jpeg" },
  { title: "REAL MADRID COMPLETINO BAMBINO HOME 2026/27", team: "Real Madrid", kind: "kit", type: "Home", image: "2d/3e/f2ddfc3239cd14c87717f262ea8c.jpeg" },
  { title: "REAL MADRID MAGLIA BAMBINO HOME 2026/27", team: "Real Madrid", kind: "shirt", type: "Home", image: "28/4b/635687a590fc3b30f7dafc7fd21c.jpeg" },
  { title: "REAL MADRID COMPLETINO BAMBINO PORTIERE 2026/27", team: "Real Madrid", kind: "kit", type: "Portiere", image: "f8/72/82d41b060e7cffd42819550e9ded.jpeg" },
  { title: "LIVERPOOL MAGLIA BAMBINO HOME 2026/27", team: "Liverpool", kind: "shirt", type: "Home", image: "49/3c/68b248711f425ce4ff7136cb851b.jpeg" },
  { title: "JUVENTUS MAGLIA BAMBINO PORTIERE 2026/27", team: "Juventus", kind: "shirt", type: "Portiere", image: "93/94/8fdf2e444ee20c25be61cfbd9924.jpeg" },
  { title: "BRASILE MAGLIA BAMBINO HOME 2026/27", team: "Brasile", kind: "shirt", type: "Home", image: "b7/8d/ad26aff58bcab648274b2ebddc83.jpeg" },
  { title: "ARSENAL COMPLETINO BAMBINO HOME 2026/27", team: "Arsenal", kind: "kit", type: "Home", image: "a3/b3/3fab52d1e49294ae877aec07a3cb.jpeg" },
  { title: "ARSENAL MAGLIA BAMBINO HOME 2026/27", team: "Arsenal", kind: "shirt", type: "Home", image: "73/26/862e37b33c01aa4c5c50f3454670.jpeg" },
  { title: "MANCHESTER UNITED MAGLIA BAMBINO HOME 2026/27", team: "Manchester United", kind: "shirt", type: "Home", image: "81/a4/a03b5c997716ef77d98046162a63.jpeg" },
  { title: "SPAGNA MAGLIA BAMBINO HOME 2026/27", team: "Spagna", kind: "shirt", type: "Home", image: "63/06/9c131e42c598fcbd13c9370a3e61.jpeg" },
  { title: "MANCHESTER CITY MAGLIA BAMBINO HOME 2026/27", team: "Manchester City", kind: "shirt", type: "Home", image: "3e/bf/8fbaf7c9617ec728658fefa00c0e.jpeg" },
  { title: "ITALIA MAGLIA BAMBINO HOME 2026/27", team: "Italia", kind: "shirt", type: "Home", image: "36/17/042497432405360d0e7541f6ce59.jpeg" },
  { title: "FRANCIA MAGLIA BAMBINO HOME 2026/27", team: "Francia", kind: "shirt", type: "Home", image: "99/12/1f42e2bb40952a63123e5509d923.jpeg" },
  { title: "BORUSSIA DORTMUND MAGLIA BAMBINO HOME 2026/27", team: "Borussia Dortmund", kind: "shirt", type: "Home", image: "cb/6c/0b2780e5b52c4cff5318c6247e4a.jpeg" },
  { title: "POLONIA MAGLIA BAMBINO HOME 2026/27", team: "Polonia", kind: "shirt", type: "Home", image: "13/af/3c74f9e8d6e6f7957b3dadfabc89.jpeg" },
  { title: "INGHILTERRA MAGLIA BAMBINO HOME 2026/27", team: "Inghilterra", kind: "shirt", type: "Home", image: "86/72/3f73d3977ef3627369150671563e.jpeg" },
  { title: "INGHILTERRA MAGLIA BAMBINO AWAY 2026/27", team: "Inghilterra", kind: "shirt", type: "Away", image: "5a/4f/48f731e978f73d49eec94a7a2540.jpeg" },
  { title: "OLANDA MAGLIA BAMBINO HOME 2026/27", team: "Olanda", kind: "shirt", type: "Home", image: "83/08/a652426652b46a7b52cdae2ad4ae.jpeg" },
  { title: "OLANDA COMPLETINO BAMBINO HOME 2026/27", team: "Olanda", kind: "kit", type: "Home", image: "c4/7a/00241102f32f974e0555eaf7cbd6.jpeg" },
  { title: "OLANDA MAGLIA BAMBINO AWAY 2026/27", team: "Olanda", kind: "shirt", type: "Away", image: "56/a8/ab0ed56d5e074e938b3903228edd.jpeg" },
  { title: "STATI UNITI MAGLIA BAMBINO HOME 2026/27", team: "Stati Uniti", kind: "shirt", type: "Home", image: "27/ed/fe532b8d5ad0f7e7dca1e0acf0d3.jpeg" },
  { title: "MAROCCO MAGLIA BAMBINO HOME 2026/27", team: "Marocco", kind: "shirt", type: "Home", image: "6c/c8/d775d29fcedf89f2ed47bf7d56a2.jpeg" },
  { title: "EGITTO MAGLIA BAMBINO HOME 2026/27", team: "Egitto", kind: "shirt", type: "Home", image: "cd/de/783128a17d764e8911190b021124.jpeg" },
  { title: "PORTOGALLO MAGLIA BAMBINO AWAY 2026/27", team: "Portogallo", kind: "shirt", type: "Away", image: "7e/10/3db20b849da2952f2198cffe2ddd.jpeg" },
  { title: "PORTOGALLO MAGLIA BAMBINO HOME 2026/27", team: "Portogallo", kind: "shirt", type: "Home", image: "3f/33/69dbdc0d922937b0665ce5c1c21f.jpeg" },
];

const PRICES = {
  shirt: { price: "34.99", discountedPrice: "29.99" },
  kit: { price: "49.99", discountedPrice: "44.99" },
};
const SIZES = ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"];

function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function copy(item: Item) {
  if (item.kind === "kit") return {
    shortDescription: `Completino calcio bambino ${item.team} - maglia + pantaloncini`,
    description: `Completino calcio per bambini ${item.team}. Include maglia e pantaloncini.`,
  };
  return {
    shortDescription: `Maglia calcio bambino ${item.team} - 2026/27`,
    description: `Maglia calcio per bambini ${item.team} 2026/27. Tessuto traspirante e stampa curata in ogni dettaglio.`,
  };
}

async function main() {
  const category = await prisma.category.findUnique({ where: { slug: "completini-bambino" } });
  if (!category) throw new Error("Missing category: completini-bambino");

  let created = 0;
  let skipped = 0;
  for (const item of items) {
    const slug = slugify(item.title);
    if (await prisma.product.findUnique({ where: { slug } })) {
      console.log(`Skip (exists): ${item.title}`);
      skipped++;
      continue;
    }
    if (!apply) {
      console.log(`Would create ${item.title} -> ${slug}`);
      continue;
    }
    const uploaded = await cloudinary.uploader.upload(SOURCE + item.image, {
      public_id: `2tskits/completini-bambino/${slug}`,
      overwrite: false,
      resource_type: "image",
    });
    await prisma.product.create({ data: {
      title: item.title,
      slug,
      ...copy(item),
      price: new Prisma.Decimal(PRICES[item.kind].price),
      discountedPrice: new Prisma.Decimal(PRICES[item.kind].discountedPrice),
      quantity: 100,
      isActive: true,
      tags: ["Kids", item.team, item.kind === "kit" ? "Kit Calcio" : "Maglia", "2026-27", item.type],
      categoryId: category.id,
      productImages: { create: [{ url: uploaded.secure_url, alt: item.title, order: 0 }] },
      productVariants: { create: SIZES.map((size, index) => ({ color: "Default", size, isDefault: index === 1 })) },
    }});
    created++;
    console.log(`[${created}] Created ${item.title}`);
  }
  console.log(JSON.stringify({ total: items.length, created, skipped, apply }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
