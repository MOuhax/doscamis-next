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
    const publicId = `2tskits/completini-bambino/${filename}`;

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
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/2tskits/completini-bambino/${filename}`;
    }
    console.error(`  ✗ Failed: ${error.message}`);
    return imageUrl;
  }
}

// Kids kits from outletmagliecalcio.it - Italian names
const kidsKits = [
  // Page 1 - National Teams & Italian Clubs 2026-2027
  { name: "KIT CALCIO BAMBINO JUVENTUS CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Calcio-Bambino-Juventus-Home-2026-2027.jpeg" },
  { name: "KIT CALCIO BAMBINO INTER MILAN CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Calcio-Bambino-Inter-Milan-Home-2026-2027.jpeg" },
  { name: "KIT CALCIO BAMBINO GIAPPONE TRASFERTA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Giappone-Away-2026-2027.jpeg" },
  { name: "KIT CALCIO BAMBINO GERMANIA TRASFERTA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Germania-Away-2026-2027.jpeg" },
  { name: "KIT CALCIO BAMBINO SPAGNA TRASFERTA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Spagna-Away-2026-2027.jpeg" },
  { name: "KIT CALCIO BAMBINO SPAGNA CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Spagna-Home-2026-2027.jpeg" },
  { name: "KIT CALCIO BAMBINO FRANCIA EURO CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Francia-Home-Euro-2026-2027-5.jpeg" },
  { name: "KIT CALCIO BAMBINO FRANCIA TRASFERTA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Francia-Away-Euro-2026-2027.jpeg" },
  { name: "KIT CALCIO BAMBINO BRASILE TRASFERTA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Brasile-Away-2026-2027-2.jpeg" },
  { name: "KIT CALCIO BAMBINO BRASILE CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Brasile-Home-2026-2027.jpeg" },

  // Page 2 - Napoli, Juventus
  { name: "KIT CALCIO BAMBINO NAPOLI CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-napoli-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO NAPOLI TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-napoli-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO NAPOLI CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-napoli-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO JUVENTUS TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-juventus-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO JUVENTUS TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-juventus-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO JUVENTUS CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-juventus-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO JUVENTUS CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-juventus-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO JUVENTUS TERZA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-juventus-terza-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO JUVENTUS TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-juventus-away-2025-2026.jpg" },

  // Page 3 - AC Milan, National Teams
  { name: "KIT CALCIO BAMBINO AC MILAN PORTIERE TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-ac-milan-away-portiere-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AC MILAN CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-ac-milan-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AC MILAN PORTIERE CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-ac-milan-home-portiere-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AC MILAN CASA NERO 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-ac-milan-home-2024-2025-nero.jpg" },
  { name: "KIT CALCIO BAMBINO AC MILAN TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-ac-milan-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO GIAPPONE CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-giappone-home-2026-2027.jpg" },
  { name: "KIT CALCIO BAMBINO GERMANIA CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-germania-home-2026-2027.jpg" },
  { name: "KIT CALCIO BAMBINO SPAGNA CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-spagna-home-2024-2025.jpg" },

  // Page 4 - Italia, Inter Miami, Benfica, Al Nassr
  { name: "KIT CALCIO BAMBINO ITALIA CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-italia-home-2026-2027.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MIAMI TERZA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-inter-miami-terza-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MIAMI TRASFERTA 2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-inter-miami-away-2025.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MIAMI TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-inter-miami-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MIAMI CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-inter-miami-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MIAMI TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-inter-miami-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MIAMI CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-inter-miami-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO BENFICA CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-benfica-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BENFICA TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-benfica-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AL NASSR CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-al-nassr-home-2025-2026.jpg" },

  // Page 5 - Bayern Munich, Tottenham, Liverpool
  { name: "KIT CALCIO BAMBINO BAYERN MONACO PORTIERE 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-bayern-munich-2025-2026-gardien.jpg" },
  { name: "KIT CALCIO BAMBINO BAYERN MONACO TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-bayern-munich-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BAYERN MONACO CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-bayern-munich-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO BAYERN MONACO TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-bayern-munich-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO TOTTENHAM TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-tottenham-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO TOTTENHAM TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-tottenham-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO TOTTENHAM CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-tottenham-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO LIVERPOOL TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-liverpool-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO LIVERPOOL TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-liverpool-away-2025-2026.jpg" },

  // Page 6 - Manchester City & United
  { name: "KIT CALCIO BAMBINO MANCHESTER CITY QUARTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-city-quarta-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER CITY TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-city-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER CITY CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-city-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER CITY TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-city-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER UNITED TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-united-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER UNITED CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-united-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER UNITED TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-united-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER UNITED CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-united-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER UNITED TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-united-terza-2025-2026.jpg" },

  // Page 7 - Real Madrid, Barcelona
  { name: "KIT CALCIO BAMBINO REAL MADRID TERZA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-real-madrid-terza-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO REAL MADRID TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-real-madrid-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO REAL MADRID CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-real-madrid-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO REAL MADRID TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-real-madrid-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO REAL MADRID TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-real-madrid-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO BARCELLONA TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BARCELLONA CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BARCELLONA TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BARCELLONA TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO BARCELLONA CASA TRAVIS SCOTT 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-home-2024-2025-travis-scott.jpg" },

  // Page 8 - PSG, Leverkusen
  { name: "KIT CALCIO BAMBINO PSG JORDAN QUARTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-psg-jordan-quarta-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO PSG CASA 1 STELLA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-psg-home-2025-2026-1-etoile.jpg" },
  { name: "KIT CALCIO BAMBINO BAYER LEVERKUSEN TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/maglia-calcio-leverkusen-third-bambino-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BAYER LEVERKUSEN TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/maglia-calcio-leverkusen-away-bambino-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AC MILAN TRASFERTA BIANCO 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/maglia-calcio-kit-bambino-milan-ac-away-2024-2025.jpg" },

  // Additional products from page 2 (other fetches)
  { name: "KIT CALCIO BAMBINO FRANCIA TRASFERTA 1998", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-francia-away-1998.jpg" },
  { name: "KIT CALCIO BAMBINO FRANCIA EURO CASA 2024", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-francia-home-euro-2024.jpg" },
  { name: "KIT CALCIO BAMBINO FRANCIA CASA 1998", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-francia-home-1998.jpg" },
  { name: "KIT CALCIO BAMBINO BRASILE CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-brasile-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO BRASILE TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-brasile-away-2024-2025-2.jpg" },
  { name: "KIT CALCIO BAMBINO ARGENTINA TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-argentina-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO ARGENTINA CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-argentina-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO ARGENTINA CASA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-argentina-home-2026-2027.jpg" },
  { name: "KIT CALCIO BAMBINO ITALIA CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-italia-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO ITALIA TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-italia-away-2024-2025.jpg" },
];

const sizes = ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"];

async function main() {
  console.log("==========================================");
  console.log("  Completini Bambino Import (Part 3)");
  console.log("==========================================\n");

  // Find the Completini Bambino category
  let category = await prisma.category.findFirst({
    where: { slug: "completini-bambino" },
  });

  if (!category) {
    category = await prisma.category.create({
      data: {
        title: "COMPLETINI BAMBINO",
        slug: "completini-bambino",
        description: "Kit Calcio Bambino - Completini per bambini con maglia e pantaloncini",
      },
    });
    console.log("Created COMPLETINI BAMBINO category\n");
  } else {
    console.log(`Found existing COMPLETINI BAMBINO category (ID: ${category.id})\n`);
  }

  const price = new Prisma.Decimal("49.99");
  let created = 0;
  let skipped = 0;

  for (const kit of kidsKits) {
    const slug = generateSlug(kit.name);

    const existing = await prisma.product.findUnique({
      where: { slug },
    });

    if (existing) {
      console.log(`Skipping existing: ${kit.name}`);
      skipped++;
      continue;
    }

    console.log(`Creating: ${kit.name}`);

    const cloudinaryUrl = await uploadToCloudinary(kit.image);

    // Extract team name for tags
    const teamMatch = kit.name.match(/BAMBINO\s+([A-Z\s]+?)\s+(CASA|TRASFERTA|TERZA|QUARTA|PORTIERE|EURO|JORDAN)/i);
    const teamName = teamMatch ? teamMatch[1].trim() : "Football Team";

    await prisma.product.create({
      data: {
        title: kit.name,
        slug,
        shortDescription: `Kit calcio bambino ${teamName} - Completino con maglia e pantaloncini`,
        description: `Kit calcio ufficiale per bambini della squadra ${teamName}. Include maglia e pantaloncini coordinati. Materiali di alta qualità, perfetto per i giovani tifosi. Taglie disponibili per bambini da 3 a 13 anni.`,
        price,
        quantity: 100,
        isActive: true,
        tags: ["Bambino", "Kids", teamName, "Kit Calcio", "Completino", "Football Kit"],
        categoryId: category.id,
        productImages: {
          create: [
            {
              url: cloudinaryUrl,
              alt: kit.name,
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
  console.log(`Total: ${kidsKits.length}`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
