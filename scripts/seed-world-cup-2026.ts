import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: join(__dirname, "..", ".env") });

import { PrismaClient, Prisma } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

function generateSlug(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/&/g, "-")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function uploadToCloudinary(imageUrl: string): Promise<string> {
  try {
    const urlParts = imageUrl.split("/");
    const filename = urlParts[urlParts.length - 1].split(".")[0].split("?")[0];
    const publicId = `2tskits/world-cup-2026/${filename}`;

    const result = await cloudinary.uploader.upload(imageUrl, {
      public_id: publicId,
      folder: "",
      overwrite: false,
      resource_type: "image",
      transformation: [
        { quality: "auto:best" },
        { fetch_format: "auto" },
      ],
    });

    console.log(`  ✓ Uploaded: ${filename}`);
    return result.secure_url;
  } catch (error: any) {
    if (error.message?.includes("already exists")) {
      const urlParts = imageUrl.split("/");
      const filename = urlParts[urlParts.length - 1].split(".")[0].split("?")[0];
      console.log(`  ✓ Already exists: ${filename}`);
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/2tskits/world-cup-2026/${filename}`;
    }
    console.error(`  ✗ Failed: ${error.message}`);
    return imageUrl;
  }
}

// World Cup 2026 jerseys - Adults only (no kids), Italian names
const worldCupJerseys = [
  // Page 1 - National Teams
  { name: "MAGLIA COSTA D'AVORIO CAN CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Cote-dIvoire-Domicile-2026-2027-3_39dbc6c6-fe77-4573-afe9-502c4b06fd35.jpg" },
  { name: "MAGLIA COLOMBIA UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Colombie-Domicile-2026-2027-1_ce166970-2b44-44e9-9b7a-b40a52ea862d.jpg" },
  { name: "MAGLIA MAROCCO COPPA DEL MONDO UOMO CASA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Maroc-Domicile-Coupe-du-Monde-2026-1_beb7aa57-7b9a-4bbd-bb81-b86d2276ffdb.jpg" },
  { name: "MAGLIA HAITI UOMO BLU CASA 2025-2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot_Haiti_Bleu_Domicile_Homme_2025_2026Maillot_Haiti_Bleu_Domicile_Homme_2025_2026.jpg" },
  { name: "MAGLIA PORTOGALLO UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Portugal-Domicile-2026-2027-1_515f2a12-4357-4bda-ac2f-6e3aa1b56b3e.jpg" },
  { name: "MAGLIA NIGERIA CASA VERDE 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Nigeria-Domicile-2026-2027.jpg" },
  { name: "MAGLIA MAROCCO COPPA DEL MONDO UOMO TRASFERTA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Maroc-Exterieur-Coupe-du-Monde-2026-1_a8ad6107-fe7c-4633-84dc-73a000df2c57.jpg" },
  { name: "MAGLIA PORTOGALLO UOMO TRASFERTA 2025-2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Portugal-Exterieur-2024-2025.jpg" },
  { name: "MAGLIA MESSICO UOMO TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Mexique-Exterieur-2026-2027-1_d5af0f7d-9cbf-4004-af80-3d02ce57e502.jpg" },
  { name: "MAGLIA REP. DEM. CONGO CASA BLU 2025-2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-domicile-republique-democratique-du-congo-2025-2026-bleu_1.jpg" },
  { name: "MAGLIA ITALIA UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Italie-Domicile-2025-2026-Homme-1-2_5b11a8e4-790c-47a3-b89c-5361b88a3f9b.jpg" },
  { name: "MAGLIA USA DONNA COPPA DEL MONDO TRASFERTA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-USA-Exterieur-2026-2027-Femme-1.jpg" },
  { name: "MAGLIA USA COPPA DEL MONDO UOMO TRASFERTA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-USA-Exterieur-2026-2027-1-1.jpg" },
  { name: "MAGLIA USA COPPA DEL MONDO UOMO CASA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-USA-Coupe-de-Monde-Domicile-Homme-2026-1_2ff0cb3b-ac66-416a-8e3f-33ca850d15e7.png" },
  { name: "MAGLIA USA DONNA COPPA DEL MONDO CASA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-USA-Domicile-2026-2027-Femme-1.jpg" },
  { name: "MAGLIA VENEZUELA DONNA CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Venezuela-Domicile-Femme-2026-2027-1.jpg" },
  { name: "MAGLIA VENEZUELA UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Venezuela-Domicile-Homme-2026-2027-1.jpg" },
  { name: "MAGLIA VENEZUELA DONNA TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Venezuela-Exterieur-Femme-2026-2027-1.jpg" },
  { name: "MAGLIA VENEZUELA UOMO TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Venezuela-Exterieur-2026-2027-1.jpg" },
  { name: "MAGLIA URUGUAY COPPA DEL MONDO UOMO CASA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Uruguay-Domicile-Coupe-du-Monde-2026-768x768.jpg" },
  { name: "MAGLIA URUGUAY COPPA DEL MONDO UOMO TRASFERTA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Uruguay-Exterieur-Coupe-du-Monde-2026-1.jpg" },
  { name: "MAGLIA TUNISIA UOMO ROSSA CASA 2025-2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Tunisie-Domicile-2025-2026-1-768x768.jpg" },
  { name: "MAGLIA TUNISIA UOMO BIANCA TRASFERTA 2025-2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Tunisie-Exterieur-2025-2026-1-768x768.jpg" },
  { name: "MAGLIA SVEZIA UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Suede-Domicile-2026-2027-1_b0c83b13-d659-45e9-aae3-633f86c7a07d.jpg" },
  { name: "MAGLIA SVEZIA UOMO TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Suede-Exterieur-2026-2027-1.jpg" },
  { name: "MAGLIA SVEZIA DONNA TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Suede-Femme-Exterieur-2026-2027-1.jpg" },
  { name: "MAGLIA SENEGAL DONNA TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Senegal-Exterieur-2026-2027-1.jpg" },
  { name: "MAGLIA SENEGAL DONNA CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Senegal-Domicile-2026-2027-1.jpg" },

  // Page 2 - Spain and other national teams
  { name: "MAGLIA SPAGNA 2 STELLE UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/camiseta-espana-2-estrellas-hombre-local-2026-2027.jpg" },
  { name: "MAGLIA SPAGNA 2 STELLE UOMO TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/camiseta-de-espana-2-estrellas-hombre-segunda-equipacion-2026-2027.webp" },
  { name: "MAGLIA SPAGNA FINALE COPPA DEL MONDO 2026 UOMO LAMINE YAMAL", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Espagne-Finale-Coupe-du-Monde-2026-Lamine-Yamal-1-800x800.jpg" },
  { name: "MAGLIA SPAGNA 1 STELLA FINALE COPPA DEL MONDO 2026 UOMO CASA", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Espagne-Finale-Coupe-du-Monde-2026-1-800x800.jpg" },
  { name: "MAGLIA SPAGNA 2 STELLE UOMO TRASFERTA SPECIALE 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-espagne-2-etoiles-homme-exterieur-special-2026-2027.jpg" },
  { name: "MAGLIA SPAGNA 2 STELLE UOMO CASA MANICHE LUNGHE 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Espagne-Domicile-2-Etoiles-2026-2027-Manches-Longues-1-800x800.jpg" },
  { name: "MAGLIA SPAGNA 2 STELLE UOMO TRASFERTA MANICHE LUNGHE 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Espagne-Exterieur-2-Etoiles-2026-2027-Manches-Longues-1-800x800.jpg" },
  { name: "MAGLIA SPAGNA 2 STELLE UOMO BADGE CAMPIONE MONDO 2026 CASA", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-espagne-2-etoiles-homme-badge-champion-du-monde-2026-domicile.jpg" },
  { name: "MAGLIA SPAGNA 2 STELLE UOMO BADGE CAMPIONE MONDO 2026 TRASFERTA", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-espagne-2-etoiles-homme-exterieur-badge-champion-du-monde-2026_jpg.jpg" },
  { name: "MAGLIA SPAGNA 2 STELLE UOMO BLU SPECIALE 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Espagne-Domicile-bleu-2-Etoiles.png" },
  { name: "MAGLIA BRASILE DONNA CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-psg-crop-top-domicile-femme-2026-2027.jpg" },
  { name: "MAGLIA SPAGNA 2 STELLE UOMO NERA SPECIALE 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Espagne-Domicile-noir-2-Etoiles-1.png" },
  { name: "MAGLIA CANADA DAVIES COPPA DEL MONDO UOMO CASA 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Canada-Domicile-2026-2027-Davies-1.jpg" },
  { name: "MAGLIA CANADA DAVIES COPPA DEL MONDO UOMO THIRD 2026", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Canada-Third-2026-2027-Davies-1.jpg" },
  { name: "MAGLIA MESSICO ALVAREZ UOMO THIRD 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Mexique-Third-2026-2027-Alvarez-1.jpg" },
  { name: "MAGLIA MESSICO CHICHARITO UOMO THIRD 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Mexique-Third-2026-2027-Chicharito-1.jpg" },
  { name: "MAGLIA MESSICO GIMENEZ UOMO THIRD 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Mexique-Third-2026-2027-Gimenez-1.jpg" },
  { name: "MAGLIA MESSICO OBERLIN UOMO THIRD 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Mexique-Third-2026-2027-Oberlin-1.jpg" },
  { name: "MAGLIA MESSICO SANCHEZ UOMO THIRD 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Mexique-Third-2026-2027-Sanchez-1.jpg" },
  { name: "MAGLIA GERMANIA UOMO PRE-PARTITA CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Allemagne-Domicile-Pre-Match-2026-2027-1.jpg" },
  { name: "MAGLIA CROAZIA GVARDIOL UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Domicile-2026-2027-Gvardiol-1.jpg" },
  { name: "MAGLIA CROAZIA KRAMARIC UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Domicile-2026-2027-Kramaric-1.jpg" },
  { name: "MAGLIA CROAZIA MODRIC UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Domicile-2026-2027-Modric-1.jpg" },
  { name: "MAGLIA CROAZIA PERISIC UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Domicile-2026-2027-Perisic-1.jpg" },
  { name: "MAGLIA CROAZIA PASALIC UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Domicile-2026-2027-Pasalic-1.jpg" },
  { name: "MAGLIA CROAZIA SUCIC UOMO CASA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Domicile-2026-2027-Sucic-1.jpg" },
  { name: "MAGLIA CROAZIA GVARDIOL UOMO TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Exterieur-2026-2027-Gvardiol-1.jpg" },
  { name: "MAGLIA CROAZIA KRAMARIC UOMO TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Exterieur-2026-2027-Kramaric-1.jpg" },
  { name: "MAGLIA CROAZIA MODRIC UOMO TRASFERTA 2026-2027", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Exterieur-2026-2027-Modric-1.jpg" },
];

const sizes = ["S", "M", "L", "XL", "XXL"];

async function main() {
  console.log("==========================================");
  console.log("  World Cup 2026 Jersey Import");
  console.log("==========================================\n");

  // Create or find the World Cup 2026 category
  let category = await prisma.category.findFirst({
    where: { slug: "world-cup-2026" },
  });

  if (!category) {
    category = await prisma.category.create({
      data: {
        title: "WORLD CUP 2026",
        slug: "world-cup-2026",
        description: "FIFA World Cup 2026 Official National Team Jerseys - USA, Mexico, Canada",
      },
    });
    console.log("Created WORLD CUP 2026 category\n");
  } else {
    console.log(`Found existing WORLD CUP 2026 category (ID: ${category.id})\n`);
  }

  const price = new Prisma.Decimal("34.99");
  let created = 0;
  let skipped = 0;

  for (const jersey of worldCupJerseys) {
    const slug = generateSlug(jersey.name);

    const existing = await prisma.product.findUnique({
      where: { slug },
    });

    if (existing) {
      console.log(`Skipping existing: ${jersey.name}`);
      skipped++;
      continue;
    }

    console.log(`Creating: ${jersey.name}`);

    const cloudinaryUrl = await uploadToCloudinary(jersey.image);

    // Extract country name for tags
    const countryMatch = jersey.name.match(/MAGLIA\s+([A-Z'.\s]+?)\s+(UOMO|DONNA|COPPA|2|1|CAN|CASA|TRASFERTA)/i);
    const countryName = countryMatch ? countryMatch[1].trim() : "National Team";

    await prisma.product.create({
      data: {
        title: jersey.name,
        slug,
        shortDescription: `Maglia ${countryName} Coppa del Mondo 2026 - Replica ufficiale`,
        description: `Maglia ufficiale della nazionale ${countryName} per la Coppa del Mondo FIFA 2026. Design autentico con materiali di alta qualità. Perfetta per i tifosi che vogliono sostenere la propria squadra al Mondiale 2026 in USA, Messico e Canada.`,
        price,
        quantity: 100,
        isActive: true,
        tags: ["World Cup 2026", "Coppa del Mondo", countryName, "National Team", "FIFA", "Football Jersey"],
        categoryId: category.id,
        productImages: {
          create: [
            {
              url: cloudinaryUrl,
              alt: jersey.name,
              order: 0,
            },
          ],
        },
        productVariants: {
          create: sizes.map((size, index) => ({
            color: "Default",
            size,
            isDefault: index === 1,
          })),
        },
      },
    });

    created++;
  }

  console.log(`\n==========================================`);
  console.log(`  Import Complete!`);
  console.log(`==========================================`);
  console.log(`Created: ${created} products`);
  console.log(`Skipped: ${skipped} existing products`);
  console.log(`Total: ${worldCupJerseys.length}`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
