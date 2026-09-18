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

// World Cup 2026 jerseys from outletdelcalcio.eu
const worldCupJerseys = [
  // Argentina
  { name: "MAGLIA ARGENTINA CASA 2026-27 MESSI", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/2_d7a70977-1141-4eba-846c-b72e01ab7014.png" },
  { name: "MAGLIA ARGENTINA CASA 2026-27 ALVAREZ", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/20_82afcb2f-7743-4d4e-b48e-7d2718938c21.png" },
  { name: "MAGLIA MONDIALI ARGENTINA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/100.png" },
  { name: "MAGLIA ARGENTINA TRASFERTA 2026-27 MESSI", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/19_e8a2b1f3-7283-40b2-98d0-c094e59399ad.png" },
  { name: "MAGLIA ARGENTINA TRASFERTA 2026-27 ALVAREZ", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/22_6969ff0d-23fc-4ba8-bb70-2db1a007bd62.png" },
  { name: "MAGLIA MONDIALI ARGENTINA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/7_72eddaf0-ee2d-44e7-a946-c41a1a941b93.png" },

  // Brasil
  { name: "MAGLIA BRASILE CASA 2026-27 NEYMAR JR", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/9_3372fe34-04a4-4828-b171-a21497b42270.png" },
  { name: "MAGLIA MONDIALI BRASILE CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/11_21a33de3-5a06-45fc-a39f-4c35236e9229.png" },
  { name: "MAGLIA BRASILE TRASFERTA 2026-27 NEYMAR JR", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/8_2a34d280-9a95-41fa-b2b5-e72a7a283f4a.png" },
  { name: "MAGLIA MONDIALI BRASILE TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/18_99178277-7bf3-4852-b210-b9243231cc7a.png" },

  // Spagna
  { name: "MAGLIA SPAGNA CASA 2026-27 LAMINE YAMAL", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/4_8fb30956-8895-441f-89d5-e2f4a9d8b9a8.png" },
  { name: "MAGLIA MONDIALI SPAGNA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/30_2f152fdd-2806-4352-9e7e-ce04b462a650.png" },
  { name: "MAGLIA SPAGNA TRASFERTA 2026-27 LAMINE YAMAL", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/1_9651704a-ed8b-4d3c-b574-ee9ea6e46e38.png" },
  { name: "MAGLIA MONDIALI SPAGNA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/3_e5ac8ed0-845b-457a-83a1-f74d955a1dcd.png" },

  // Colombia
  { name: "MAGLIA COLOMBIA CASA 2026-27 LUIS DIAZ", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/31_7f18c847-c431-4ba0-9f54-c558b7b3f84d.png" },
  { name: "MAGLIA COLOMBIA CASA 2026-27 JAMES RODRIGUEZ", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/1_7b5ca104-0bb4-42cc-b6fb-59b48f916da7.png" },
  { name: "MAGLIA MONDIALI COLOMBIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/35_4f872337-35ca-40ca-8864-03f10c14befa.png" },
  { name: "MAGLIA MONDIALI COLOMBIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/120.png" },

  // Francia
  { name: "MAGLIA FRANCIA CASA 2026-27 MBAPPE", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/23_bf945752-952b-4b0c-984a-dd9b6997158f.png" },
  { name: "MAGLIA FRANCIA TRASFERTA 2026-27 MBAPPE", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/25_e670e327-c917-4b8c-8d03-991e6bb7458c.png" },
  { name: "MAGLIA MONDIALI FRANCIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/114.png" },
  { name: "MAGLIA MONDIALI FRANCIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/39_795c5a44-6d0d-407d-a74f-f52d1f348975.png" },

  // Germania
  { name: "MAGLIA GERMANIA CASA 2026-27 MUSIALA", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/12_cc21e463-6068-415c-9691-cde9461280b7.png" },
  { name: "MAGLIA MONDIALI GERMANIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/75.png" },
  { name: "MAGLIA MONDIALI GERMANIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/88_844d9dd2-bb55-4a70-85a7-ebc2115531da.png" },

  // Croazia
  { name: "MAGLIA CROAZIA CASA 2026-27 MODRIC", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/29_a8e19be1-9127-4297-a336-bf5a9486a624.png" },
  { name: "MAGLIA MONDIALI CROAZIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/121.png" },
  { name: "MAGLIA MONDIALI CROAZIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/126.png" },

  // Scozia
  { name: "MAGLIA MONDIALI SCOZIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/58.png" },
  { name: "MAGLIA MONDIALI SCOZIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/7_30ade81f-4aca-4ffe-ad77-383f201b1c95.png" },

  // Portogallo
  { name: "MAGLIA PORTOGALLO CASA 2026-27 RONALDO", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/6_3fc31acb-7835-4eac-a4fd-5838d0c51a0b.png" },
  { name: "MAGLIA MONDIALI PORTOGALLO CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/21_0aa7763b-0f42-40dd-aa65-0d1df0047c0f.png" },
  { name: "MAGLIA MONDIALI PORTOGALLO TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/1_7ca917dc-378c-41fd-906c-d2a4161048a8.png" },

  // Arabia Saudita
  { name: "MAGLIA MONDIALI ARABIA SAUDITA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/69_b244adb8-f001-47e9-9618-4f2236a00c8e.png" },
  { name: "MAGLIA MONDIALI ARABIA SAUDITA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/21_6e40699d-a931-44e8-9251-1506fca8f277.png" },

  // Austria
  { name: "MAGLIA MONDIALI AUSTRIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/116.png" },
  { name: "MAGLIA MONDIALI AUSTRIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/19_86b011c5-d507-49dd-91ad-e525b3b13a09.png" },

  // Capo Verde
  { name: "MAGLIA MONDIALI CAPO VERDE CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/17_bd9fc670-28a4-495d-83a1-061121422789.png" },
  { name: "MAGLIA MONDIALI CAPO VERDE TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/15_9fceffd8-996c-4336-bcda-db2b16f6b298.png" },

  // Congo
  { name: "MAGLIA MONDIALI CONGO CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/13_c21a4d75-eeb9-49cb-ab1a-aa92f849ad73.png" },

  // Curacao
  { name: "MAGLIA MONDIALI CURACAO CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/9_03b226b0-d052-4092-a362-4165ef95945e.png" },
  { name: "MAGLIA MONDIALI CURACAO CASA BLU 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/8_ea1a8dee-69dd-482c-a87e-a1177299010a.png" },
  { name: "MAGLIA MONDIALI CURACAO TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/11_d54e49f0-b40a-4deb-85cb-7503c77753b6.png" },
  { name: "MAGLIA MONDIALI CURACAO TRASFERTA BIANCA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/7_8f6261b7-87ee-492f-a424-9ef7c8862f38.png" },

  // Egitto
  { name: "MAGLIA MONDIALI EGITTO CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/124_730961bb-3aed-47e5-899e-7300309aec88.png" },
  { name: "MAGLIA MONDIALI EGITTO TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/5_c0d3394b-9efb-4ab1-9a48-bb16d2d4e632.png" },

  // Messico
  { name: "MAGLIA MONDIALI MESSICO CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/12_8a87f247-e8eb-465a-b7d1-323f3f153c8b.png" },
  { name: "MAGLIA MONDIALI MESSICO TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/17_63cfc211-9074-4094-be7f-ace80e54b7f3.png" },
  { name: "MAGLIA MONDIALI MESSICO TERZA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/3_76559b3d-a8bb-4030-a92f-6010c2be05dc.png" },

  // Tunisia
  { name: "MAGLIA MONDIALI TUNISIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/70_90131f06-27d0-4752-b7ce-e72a55e9754d.png" },
  { name: "MAGLIA MONDIALI TUNISIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/68.png" },
  { name: "MAGLIA MONDIALI TUNISIA TERZA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/1_b5398f61-af95-4bd6-88ed-01c1716edb7c.png" },

  // Repubblica Ceca
  { name: "MAGLIA MONDIALI REPUBBLICA CECA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/32_c03be65c-ef9f-4d9a-9542-80d75a3d8608.png" },
  { name: "MAGLIA MONDIALI REPUBBLICA CECA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/6_545779a4-08af-438f-9ab8-ed024773c032.png" },

  // Algeria
  { name: "MAGLIA ALGERIA CASA 2026-27 MAHREZ", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/15_32689a8e-8971-46c9-8642-a1ce8c7a397a.png" },
  { name: "MAGLIA MONDIALI ALGERIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/29_95170085-ffc6-4bf2-8862-87eeec09b356.png" },
  { name: "MAGLIA MONDIALI ALGERIA CASA VERDE 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/117.png" },
  { name: "MAGLIA MONDIALI ALGERIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/25_99832267-da14-4cfe-8c8b-5ad2a3228a99.png" },

  // Belgio
  { name: "MAGLIA MONDIALI BELGIO CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/65.png" },
  { name: "MAGLIA MONDIALI BELGIO TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/98_42253837-57c0-455a-968c-d3a3d8f1cf91.png" },

  // Uruguay
  { name: "MAGLIA MONDIALI URUGUAY CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/27_b3b47749-cc23-4397-ab37-62e406c72283.png" },
  { name: "MAGLIA MONDIALI URUGUAY TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/1f118165c04e.webp" },

  // Australia
  { name: "MAGLIA MONDIALI AUSTRALIA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/48.png" },
  { name: "MAGLIA MONDIALI AUSTRALIA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/23_271ab442-5731-41ae-bbb8-7513e61c62d2.png" },

  // Haiti
  { name: "MAGLIA MONDIALI HAITI CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/camisetaoficialhaiti2026frente_1080x_53a4a7ac-a511-45db-b90e-929e6a52a5b7.webp" },
  { name: "MAGLIA MONDIALI HAITI TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/19_4b685ce6-8ccf-411e-979c-3ff23e73a31d.png" },

  // Ghana
  { name: "MAGLIA MONDIALI GHANA CASA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/110.png" },
  { name: "MAGLIA MONDIALI GHANA TRASFERTA 2026-27", image: "https://cdn.shopify.com/s/files/1/0660/5153/9203/files/23_271ab442-5731-41ae-bbb8-7513e61c62d2.png" },
];

const sizes = ["S", "M", "L", "XL", "XXL"];

async function main() {
  console.log("==========================================");
  console.log("  World Cup 2026 Jersey Import (Part 2)");
  console.log("==========================================\n");

  // Find the World Cup 2026 category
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
    const countryMatch = jersey.name.match(/MAGLIA\s+(MONDIALI\s+)?([A-Z\s]+?)\s+(CASA|TRASFERTA|TERZA)/i);
    const countryName = countryMatch ? countryMatch[2].trim() : "National Team";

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
