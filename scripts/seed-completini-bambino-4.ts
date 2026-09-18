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

// Additional kids kits from outletmagliecalcio.it - Products missed in first import
const kidsKits = [
  // Page 2 - New products
  { name: "KIT CALCIO BAMBINO ARGENTINA TRASFERTA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/05/Kit-Bambino-Calcio-Argentina-Away-2026-2027.jpeg" },
  { name: "KIT CALCIO BAMBINO ITALIA TRASFERTA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/04/Kit-Bambino-Calcio-Italia-Away-2026-2027.jpeg" },
  { name: "MAGLIA KIT BAMBINO CALCIO JUVENTUS SPECIALE 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/maglia-kit-bambino-calcio-juventus-2025-2026.png" },
  { name: "MAGLIA KIT BAMBINO CALCIO JUVENTUS SPECIALE 2 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/maglia-kit-bambino-calcio-juventus-2025-2026-2.png" },
  { name: "KIT CALCIO BAMBINO AS ROMA TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2025/12/kit-calcio-bambino-as-roma-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AS ROMA TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-as-roma-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO AS ROMA CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-as-roma-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AS ROMA TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-as-roma-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO NAPOLI TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-napoli-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO NAPOLI HALLOWEEN 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-napoli-halloween-2025-2026.jpg" },

  // Page 4 - Inter Milan
  { name: "KIT CALCIO BAMBINO INTER MILAN TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-inter-milan-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MILAN EDIZIONE SPECIALE VR46 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-inter-milan-away-edizione-speciale-vr46-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MILAN TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-inter-milan-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MILAN TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-inter-milan-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MILAN TERZA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-inter-milan-terza-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO INTER MILAN CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-inter-milan-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AC MILAN TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-calcio-bambino-ac-milan-away-2025-2026.jpg" },

  // Page 5 - Spagna
  { name: "KIT CALCIO BAMBINO SPAGNA CASA ALTRA 2026-2027", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-spagna-home-2026-2027.jpg" },

  // Page 8 - Al Nassr, Ajax, Dortmund, Bayern
  { name: "KIT CALCIO BAMBINO AL NASSR TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-al-nassr-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AL NASSR TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-al-nassr-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AJAX CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-ajax-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AJAX TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-ajax-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO AJAX TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-ajax-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BORUSSIA DORTMUND CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-bvb-dortmund-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BORUSSIA DORTMUND TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-bvb-dortmund-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BAYERN MONACO CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-bayern-munich-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BAYERN MONACO TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-bayern-munich-away-2024-2025.jpg" },

  // Page 9 - Liverpool Away
  { name: "KIT CALCIO BAMBINO LIVERPOOL TRASFERTA ALTRA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-liverpool-away-2025-2026.jpg" },

  // Page 10 - Liverpool, Chelsea
  { name: "KIT CALCIO BAMBINO LIVERPOOL TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-liverpool-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO LIVERPOOL TERZA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-liverpool-terza-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO LIVERPOOL CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-liverpool-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO CHELSEA TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-chelsea-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO CHELSEA TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-chelsea-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO CHELSEA CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-chelsea-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO CHELSEA TRASFERTA MONDIALE FIFA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-chelsea-away-2025-2026-champions-dumondefifa.jpg" },
  { name: "KIT CALCIO BAMBINO CHELSEA CASA MONDIALE FIFA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-chelsea-home-2025-2026-champions-dumondefifa.jpg" },
  { name: "KIT CALCIO BAMBINO MANCHESTER CITY MONDIALE CLUB 2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-manchester-city-home-coupe-du-monde-des-clubs-2025.jpg" },

  // Page 12 - Arsenal, Atletico Madrid
  { name: "KIT CALCIO BAMBINO ARSENAL TERZA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2025/12/kit-bambino-calcio-arsenal-terza-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO ARSENAL CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2025/12/kit-bambino-calcio-arsenal-home-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO ARSENAL TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2025/12/kit-bambino-calcio-arsenal-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO ARSENAL CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2025/12/kit-bambino-calcio-arsenal-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO ARSENAL TRASFERTA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2025/12/kit-bambino-calcio-arsenal-away-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO ARSENAL TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2025/12/kit-bambino-calcio-arsenal-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO ATLETICO MADRID TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-atletico-madrid-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO ATLETICO MADRID TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-atletico-madrid-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO ATLETICO MADRID CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-atletico-madrid-home-2025-2026.jpg" },

  // Page 14 - Barcelona, OM, PSG
  { name: "KIT CALCIO BAMBINO BARCELLONA QUARTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-quarta-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO BARCELLONA CASA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-home-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO BARCELLONA TERZA 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-terza-2024-2025.jpg" },
  { name: "KIT CALCIO BAMBINO BARCELLONA TRASFERTA TRAVIS SCOTT 2024-2025", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-barcellona-away-2024-2025-travis-scott.jpg" },
  { name: "KIT CALCIO BAMBINO OLYMPIQUE MARSIGLIA CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-om-home-2025-2026.jpeg" },
  { name: "KIT CALCIO BAMBINO OLYMPIQUE MARSIGLIA TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-om-away-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO OLYMPIQUE MARSIGLIA TERZA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-om-terza-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO OLYMPIQUE MARSIGLIA QUARTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-om-quarta-2025-2026.jpg" },
  { name: "KIT CALCIO BAMBINO PSG TRASFERTA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-psg-away-2025-2026-28-10-13-anni.jpg" },

  // Page 13 - Real Madrid additional
  { name: "KIT CALCIO BAMBINO REAL MADRID CASA 2025-2026", image: "https://outletmagliecalcio.it/wp-content/uploads/2026/01/kit-bambino-calcio-real-madrid-home-2025-2026.jpg" },
];

const sizes = ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"];

async function main() {
  console.log("==========================================");
  console.log("  Completini Bambino Import (Part 4 - Missing Products)");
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
    const teamMatch = kit.name.match(/BAMBINO\s+([A-Z\s]+?)\s+(CASA|TRASFERTA|TERZA|QUARTA|PORTIERE|EURO|JORDAN|SPECIALE|HALLOWEEN|EDIZIONE|MONDIALE)/i);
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
  console.log(`Total in script: ${kidsKits.length}`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
