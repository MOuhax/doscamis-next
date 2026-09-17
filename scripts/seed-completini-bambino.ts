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

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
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
      transformation: [{ quality: "auto:best" }, { fetch_format: "auto" }],
    });

    console.log(`  ✓ Uploaded: ${filename.substring(0, 40)}...`);
    return result.secure_url;
  } catch (error: any) {
    if (error.message?.includes("already exists")) {
      const urlParts = imageUrl.split("/");
      const filename = urlParts[urlParts.length - 1].split(".")[0].split("?")[0];
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/2tskits/completini-bambino/${filename}`;
    }
    console.error(`  ✗ Failed: ${error.message}`);
    return imageUrl;
  }
}

// Kids Kits with Italian names
const kidsKits = [
  // Spain
  { name: "SPAGNA COMPLETINO BAMBINO HOME 2 STELLE 2026-27", team: "Spagna", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Espagne-Domicile-2-Etoiles-2026-2027.jpg" },
  { name: "SPAGNA COMPLETINO BAMBINO LAMINE YAMAL HOME 2 STELLE 2026-27", team: "Spagna", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Espagne-Domicile-2026-2027-Lamine-Yamal-2-Etoiles-1.jpg" },
  { name: "SPAGNA COMPLETINO BAMBINO AWAY 2 STELLE 2026-27", team: "Spagna", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Espagne-Kit-Enfant-Exterieur-2-Etoiles-2026-2027.jpg" },
  { name: "SPAGNA COMPLETINO BAMBINO LAMINE YAMAL AWAY 2 STELLE 2026-27", team: "Spagna", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Espagne-Exterieur-2026-2027-Lamine-Yamal-2-Etoiles-1-800x800.jpg" },
  { name: "SPAGNA COMPLETINO BAMBINO LAMINE YAMAL AWAY 2026-27", team: "Spagna", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Espagne-Exterieur-2026-2027-Lamine-Yamal-1-1_5bb2fd2e-7e6d-4887-9ac0-8a03566ec754.jpg" },
  { name: "SPAGNA COMPLETINO BAMBINO LAMINE YAMAL HOME 2026-27", team: "Spagna", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Espagne-Domicile-2026-2027-Lamine-Yamal.jpg" },
  { name: "SPAGNA COMPLETINO BAMBINO HOME 2026-27", team: "Spagna", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Espagne-Domicile-2025-2026-1_32b3c59d-be7f-471c-bfa2-fd2ff945de06.jpg" },
  { name: "SPAGNA COMPLETINO BAMBINO HOME EURO 2024", team: "Spagna", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Espagne-Domicile-Euro-2024.jpg" },

  // France
  { name: "FRANCIA COMPLETINO BAMBINO AWAY VERDE COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-france-exterieur-blanc-2025-2026-world-cup_c36fa734-bbba-4dae-8a5f-e59988b1acfc.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO HOME COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-france-domicile-2025-2026-coupe-du-monde_33b6e1fe-62ff-4844-a003-6e87edd1e388.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO OLISE AWAY VERDE COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Equipe-de-France-Kit-Enfant-Vert-Coupe-du-Monde-2026-Olise-1.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO MBAPPE AWAY VERDE COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Equipe-de-France-Kit-Enfant-Vert-Coupe-du-Monde-2026-Mbappe.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO OLISE HOME COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Equipe-de-France-Kit-Enfant-Domicile-Coupe-du-Monde-2026-Olise.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO DOUE AWAY VERDE COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Equipe-de-France-Kit-Enfant-Vert-Coupe-du-Monde-2026-Doue-1.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO DEMBELE AWAY VERDE COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Equipe-de-France-Kit-Enfant-Vert-Coupe-du-Monde-2026-Dembele.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO MBAPPE HOME COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Equipe-de-France-Kit-Enfant-Domicile-Coupe-du-Monde-2026-Mbappe.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO PORTIERE ROSA COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-france-rose-kit-enfant-gardien-coupe-du-monde-2026.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO HOME EURO 2024", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Equipe-De-France-Domicile-Euro-2024.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO DEMBELE HOME COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Equipe-de-France-Kit-Enfant-Domicile-Coupe-du-Monde-2026-Dembele.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO PORTIERE VERDE COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-france-gardien-kit-enfant-vert-coupe-du-monde-2026.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO CHERKI AWAY VERDE COPPA DEL MONDO 2026", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Equipe-de-France-Kit-Enfant-Vert-Coupe-du-Monde-2026-Cherki-1.jpg" },
  { name: "FRANCIA COMPLETINO BAMBINO RETRO HOME 1998", team: "Francia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-equipe-de-france-domicile-1998.jpg" },

  // PSG
  { name: "PSG COMPLETINO BAMBINO HOME 1 STELLA 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-psg-2-etoiles-back-2-back-2025-2026.jpg" },
  { name: "PSG COMPLETINO BAMBINO HOME 2026-27", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-psg-2-etoiles-domicile-2026-2027.jpg" },
  { name: "PSG COMPLETINO BAMBINO JORDAN NIGHT EDITION 2 STELLE 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Jordan-Night-2-Etoiles-Champions-DEurope-26-1.jpg" },
  { name: "PSG COMPLETINO BAMBINO JORDAN NIGHT EDITION 2 STELLE 2025-26 V2", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Jordan-Night-2-Etoiles.jpg" },
  { name: "PSG COMPLETINO BAMBINO HOME 2026-27 V2", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-PSG-Kit-Enfant-Domicile-2026-2027.jpg" },
  { name: "PSG COMPLETINO BAMBINO KVARATSKHELIA HOME 2026-27", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Domicile-2026-2027-Kvaratskhelia.jpg" },
  { name: "PSG COMPLETINO BAMBINO JORDAN NIGHT EDITION 1 STELLA 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-1-etoile-Jordan-Night-Edition-2025-2026.jpg" },
  { name: "PSG COMPLETINO BAMBINO THIRD ROSA 2024-25", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-psg-third.png" },
  { name: "PSG COMPLETINO BAMBINO AWAY 2026-27 BIANCO", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-PSG-Kit-Enfant-Exterieur-2026-2027-1.jpg" },
  { name: "PSG COMPLETINO BAMBINO AWAY CHAMPIONS LEAGUE 2 STELLE 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-2-etoiles-pack-ligue-des-champions-exterieur-2025-2026-foot-sport.jpg" },
  { name: "PSG COMPLETINO BAMBINO AWAY 2 STELLE 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Exterieur-2-Etoiles-1.jpg" },
  { name: "PSG COMPLETINO BAMBINO THIRD ROSSO 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Third-2025-2026-3.jpg" },
  { name: "PSG COMPLETINO BAMBINO JORDAN NIGHT EDITION 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Jordan-Night-Edition-2025-2026.jpg" },
  { name: "PSG COMPLETINO BAMBINO FOURTH 2024-25", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Fourth-2024-2025.jpg" },
  { name: "PSG COMPLETINO BAMBINO HOME 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Domicile-2025-2026-1.jpg" },
  { name: "PSG COMPLETINO BAMBINO DOUE HOME 2026-27", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Domicile-2026-2027-Doue.jpg" },
  { name: "PSG COMPLETINO BAMBINO DEMBELE HOME 2026-27", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Domicile-2026-2027-Dembele.jpg" },

  // Portugal
  { name: "PORTOGALLO COMPLETINO BAMBINO AWAY 2026-27", team: "Portogallo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-portugal-kit-enfant-exterieur-2026-2027-foot_aab170a0-5ea4-46c6-8325-08ed4ad1c1c7.jpg" },
  { name: "PORTOGALLO COMPLETINO BAMBINO HOME 2026-27", team: "Portogallo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Portugal-Domicile-2026-2027-2_581ee428-c606-4705-b396-c3bd8fbf272a.jpg" },
  { name: "PORTOGALLO COMPLETINO BAMBINO RONALDO HOME 2026-27", team: "Portogallo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Portugal-Domicile-2026-2027-Ronaldo.jpg" },
  { name: "PORTOGALLO COMPLETINO BAMBINO EDIZIONE SPECIALE NERO 2025-26", team: "Portogallo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Portugal-Edition-Speciale-2025-2026.jpg" },
  { name: "PORTOGALLO COMPLETINO BAMBINO RONALDO HOME 2025-26", team: "Portogallo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Portugal-Domicile-2025-2026-Ronaldo.jpg" },
  { name: "PORTOGALLO COMPLETINO BAMBINO AWAY 2025-26", team: "Portogallo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Portugal-Exterieur-2024-2025_3c9e78a5-59e5-4c16-8fc5-e442fedb5997.jpg" },
  { name: "PORTOGALLO COMPLETINO BAMBINO VITINHA HOME 2026-27", team: "Portogallo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Portugal-Domicile-2026-2027-Vitinha.jpg" },

  // Brazil
  { name: "BRASILE COMPLETINO BAMBINO AWAY 2026-27", team: "Brasile", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Bresil-Exterieur-2026-2027-1.jpg" },
  { name: "BRASILE COMPLETINO BAMBINO HOME 2026-27", team: "Brasile", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Bresil-Domicile-2026-2027-1.jpg" },
  { name: "BRASILE COMPLETINO BAMBINO HOME 2024-25", team: "Brasile", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/MAILLOT-ENFANT-DOMICILE-BRESIL-2023-2024.jpg" },

  // Belgium
  { name: "BELGIO COMPLETINO BAMBINO AWAY 2026-27", team: "Belgio", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Belgique-Exterieur-2026-2027-1_06bc9e27-13d2-4b4e-b8c4-6496fb569db0.jpg" },
  { name: "BELGIO COMPLETINO BAMBINO HOME 2026-27", team: "Belgio", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Belgique-Domicile-2025-2026-1_4d110eb8-be41-4bfb-8bcb-76b9f1a512c8.jpg" },
  { name: "BELGIO COMPLETINO BAMBINO AWAY EURO 2024-25", team: "Belgio", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Belgique-Exterieur-Euro-2024-2025.jpg" },

  // Morocco
  { name: "MAROCCO COMPLETINO BAMBINO HOME COPPA DEL MONDO 2026", team: "Marocco", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Maroc-Coupe-du-Monde-Domicile-2026-1.jpg" },
  { name: "MAROCCO COMPLETINO BAMBINO AWAY COPPA DEL MONDO 2026", team: "Marocco", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Maroc-Coupe-du-Monde-Exterieur-2026-1.jpg" },
  { name: "MAROCCO COMPLETINO BAMBINO HOME 2024-25", team: "Marocco", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Maroc-Domicile-2024-2025.jpg" },

  // Argentina
  { name: "ARGENTINA COMPLETINO BAMBINO AWAY 3 STELLE 2026-27", team: "Argentina", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Argentine-Exterieur-2026-2027_63da05d9-c552-4a07-970f-151272881125.jpg" },
  { name: "ARGENTINA COMPLETINO BAMBINO MESSI HOME 3 STELLE 2026-27", team: "Argentina", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Argentine-Domicile-2025-2026-Messi.jpg" },
  { name: "ARGENTINA COMPLETINO BAMBINO MESSI AWAY 3 STELLE 2026-27", team: "Argentina", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Argentine-Exterieur-2026-2027-Messi-1.jpg" },

  // Turkey
  { name: "TURCHIA COMPLETINO BAMBINO AWAY ROSSO 2025-26", team: "Turchia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-turquie-exterieur-rouge-2025-2026.jpg" },
  { name: "TURCHIA COMPLETINO BAMBINO HOME BIANCO 2025-26", team: "Turchia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-turquie-domicile-blanc-2025-2026.jpg" },

  // Al Nassr
  { name: "AL NASSR COMPLETINO BAMBINO RONALDO HOME 2025-26", team: "Al Nassr", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Al-Nassr-Domicile-2025-2026-Ronaldo.jpg" },

  // Bayern Munich
  { name: "BAYERN MONACO COMPLETINO BAMBINO HOME ROSSO 2025-26", team: "Bayern Monaco", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Bayern-Munich-Domicile-2025-2026.jpg" },
  { name: "BAYERN MONACO COMPLETINO BAMBINO AWAY 2025-26", team: "Bayern Monaco", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Bayern-Munich-Exterieur-2025-2026.jpg" },

  // Real Madrid
  { name: "REAL MADRID COMPLETINO BAMBINO HOME 2025-26", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Real-Madrid-Domicile-2025-2026_ff747efb-026c-40a7-b59d-fd198b69d406.jpg" },

  // Senegal
  { name: "SENEGAL COMPLETINO BAMBINO HOME BIANCO 2026-27", team: "Senegal", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-senegal-domicile-2026-2027-blanc-foot-sport.jpg" },
  { name: "SENEGAL COMPLETINO BAMBINO AWAY VERDE 2026-27", team: "Senegal", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-senegal-vert-exterieur-2026-2027-foot-sport.jpg" },

  // Juventus
  { name: "JUVENTUS COMPLETINO BAMBINO HOME 2025-26", team: "Juventus", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Haiti-Exterieur-Blanc-2026-2027.jpg" },

  // Marseille
  { name: "MARSIGLIA COMPLETINO BAMBINO HOME 2025-26", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-OM-Kit-Enfant-Domicile-2026-2027.jpg" },

  // Monaco
  { name: "AS MONACO COMPLETINO BAMBINO HOME 2025-26", team: "AS Monaco", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-AS-Monaco-Domicile-2025-2026_d7cbfe01-7d37-46cb-8cc4-21bb522d973e.jpg" },

  // Colombia
  { name: "COLOMBIA COMPLETINO BAMBINO HOME 2026-27", team: "Colombia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Colombie-Domicile-2026-2027_c7af8646-d07f-4cf6-b5e9-468d8218f909.jpg" },

  // Algeria
  { name: "ALGERIA COMPLETINO BAMBINO AWAY VERDE 2024-25", team: "Algeria", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/algerie-maillot-kit-enfant-vert-exterieur--2024-2025.jpg" },
  { name: "ALGERIA COMPLETINO BAMBINO AWAY 2026-27", team: "Algeria", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Algerie-Exterieur-2026-2027.jpg" },

  // Lyon
  { name: "LIONE COMPLETINO BAMBINO AWAY 2025-26", team: "Lione", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-OL-Exterieur-2025-2026_32a5a32d-aff5-48c1-a31a-39a1cdb266b5.jpg" },

  // Manchester City
  { name: "MANCHESTER CITY COMPLETINO BAMBINO HAALAND HOME 2026-27", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Domicile-2026-2027-Haaland.jpg" },
];

const sizes = ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"];

async function main() {
  console.log("==========================================");
  console.log("  Completini Bambino Import");
  console.log("==========================================\n");

  let category = await prisma.category.findFirst({
    where: { title: { equals: "COMPLETINI BAMBINO", mode: "insensitive" } },
  });

  if (!category) {
    category = await prisma.category.create({
      data: {
        title: "COMPLETINI BAMBINO",
        slug: "completini-bambino",
        description: "Completini calcio per bambini - Kids football kits",
      },
    });
    console.log("Created COMPLETINI BAMBINO category\n");
  } else {
    console.log(`Found existing category (ID: ${category.id})\n`);
  }

  const price = new Prisma.Decimal("49.99");
  let created = 0;
  let skipped = 0;

  for (const kit of kidsKits) {
    const slug = generateSlug(kit.name);

    const existing = await prisma.product.findUnique({ where: { slug } });

    if (existing) {
      console.log(`Skipping existing: ${kit.name}`);
      skipped++;
      continue;
    }

    console.log(`Creating: ${kit.name}`);

    const cloudinaryUrl = await uploadToCloudinary(kit.image);

    await prisma.product.create({
      data: {
        title: kit.name,
        slug,
        shortDescription: `Completino calcio bambino ${kit.team} - maglia + pantaloncini`,
        description: `Completino calcio per bambini ${kit.team}. Include maglia e pantaloncini. Replica di alta qualità con design autentico. Perfetto per i giovani tifosi.`,
        price,
        quantity: 100,
        isActive: true,
        tags: ["Completini Bambino", "Kids Kit", kit.team, "Football Kit", "Calcio Bambino"],
        categoryId: category.id,
        productImages: {
          create: [{ url: cloudinaryUrl, alt: kit.name, order: 0 }],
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
