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
  return text.toString().toLowerCase().trim().replace(/&/g, "-").replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
}

async function uploadToCloudinary(imageUrl: string): Promise<string> {
  try {
    const urlParts = imageUrl.split("/");
    const filename = urlParts[urlParts.length - 1].split(".")[0].split("?")[0];
    const publicId = `2tskits/completini-bambino/${filename}`;
    const result = await cloudinary.uploader.upload(imageUrl, {
      public_id: publicId, folder: "", overwrite: false, resource_type: "image",
      transformation: [{ quality: "auto:best" }, { fetch_format: "auto" }],
    });
    console.log(`  ✓ Uploaded`);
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

// Additional Kids Kits - Part 2
const kidsKits = [
  // Inter Miami
  { name: "INTER MIAMI COMPLETINO BAMBINO MESSI HOME 2023-24", team: "Inter Miami", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Inter-Miami-Messi-2023-2024-Domicile.jpg" },
  { name: "INTER MIAMI COMPLETINO BAMBINO MESSI HOME 2025-26", team: "Inter Miami", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Inter-Miami-2025-2026-Domicile.jpg" },
  { name: "INTER MIAMI COMPLETINO BAMBINO AWAY 2024-25", team: "Inter Miami", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Inter-Miami-Messi-2024-2025-Exterieur_003c7ac1-2e62-47f7-9613-fbf9c9df745d.jpg" },
  { name: "INTER MIAMI COMPLETINO BAMBINO MESSI AWAY 2023-24", team: "Inter Miami", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Inter-Miami-Messi-2023-2024-Exterieur-6_80e10294-0e43-47d8-8ae6-7e6f87b98f9d.jpg" },
  { name: "INTER MIAMI COMPLETINO BAMBINO AWAY 2025-26", team: "Inter Miami", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Inter-Miami-2025-2026-Exterieur.jpg" },

  // Manchester City
  { name: "MANCHESTER CITY COMPLETINO BAMBINO PORTIERE ROSA 2025-26", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Domicile-2025-2026-Gardien-Rose-1.jpg" },
  { name: "MANCHESTER CITY COMPLETINO BAMBINO FOURTH 2025-26", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Fourth-2025-2026-1-768x768.jpg" },
  { name: "MANCHESTER CITY COMPLETINO BAMBINO FODEN HOME 2026-27", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Domicile-2026-2027-Foden_94200c64-a4fb-4c96-83e2-a9843e3249c3.jpg" },
  { name: "MANCHESTER CITY COMPLETINO BAMBINO CHERKI HOME 2026-27", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Domicile-2026-2027-Cherki_8eb5bf85-5ab2-4b36-973d-ab7ce68b86e1.jpg" },
  { name: "MANCHESTER CITY COMPLETINO BAMBINO HOME 2026-27", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Domicile-2026-2027.jpg" },
  { name: "MANCHESTER CITY COMPLETINO BAMBINO AWAY 2025-26", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Exterieur-2025-2026_64d18814-76d7-4305-bc2a-5b5146ac1b3b.jpg" },
  { name: "MANCHESTER CITY COMPLETINO BAMBINO PORTIERE VERDE 2025-26", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Domicile-2025-2026-Gardien-Vert-1.jpg" },
  { name: "MANCHESTER CITY COMPLETINO BAMBINO THIRD 2025-26", team: "Manchester City", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Manchester-City-Third-2025-2026.jpg" },

  // Al Nassr
  { name: "AL NASSR COMPLETINO BAMBINO HOME 2025-26", team: "Al Nassr", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Al-Nassr-Domicile-2025-2026.jpg" },
  { name: "AL NASSR COMPLETINO BAMBINO HOME 2024-25", team: "Al Nassr", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-AL-Nassr-Domicile-2024-2025.jpg" },
  { name: "AL NASSR COMPLETINO BAMBINO RONALDO AWAY NERO 2024-25", team: "Al Nassr", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Ronaldo-AL-Nassr-Exterieur-2024-2025-Kit-Enfant_fe13b2a1-0836-4500-bd7f-c5708bfc114d.jpg" },
  { name: "AL NASSR COMPLETINO BAMBINO AWAY 2025-26", team: "Al Nassr", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Al-Nassr-Exterieur-2025-2026.jpg" },

  // Algeria
  { name: "ALGERIA COMPLETINO BAMBINO HOME 2026-27", team: "Algeria", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Algerie-Domicile-2026-2027.jpg" },

  // Mexico
  { name: "MESSICO COMPLETINO BAMBINO AWAY 2026-27", team: "Messico", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Mexique-Kit-Enfant-Exterieur-2026-2027_17474dfe-d981-4cb5-996f-c5f0d688f664.jpg" },

  // Colombia
  { name: "COLOMBIA COMPLETINO BAMBINO LUIS DIAZ AWAY 2026-27", team: "Colombia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Colombie-Exterieur-2026-2027-Luis-Diaz-1.jpg" },

  // Brazil
  { name: "BRASILE COMPLETINO BAMBINO PORTIERE VERDE 2026-27", team: "Brasile", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-bresil-gardien-vert-kit-enfant-domicile-2026-2027.png" },
  { name: "BRASILE COMPLETINO BAMBINO HOME 2023", team: "Brasile", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/MAILLOT-ENFANT-DOMICILE-BRESIL-2022-2023-1.jpg" },
  { name: "BRASILE COMPLETINO BAMBINO AWAY 2024-25", team: "Brasile", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Bresil-Enfant-Exterieur-2024-2025.jpg" },

  // Norway
  { name: "NORVEGIA COMPLETINO BAMBINO HAALAND HOME 2026-27", team: "Norvegia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Norvege-Kit-Enfant-Domicile-2026-2027-Haaland.jpg" },
  { name: "NORVEGIA COMPLETINO BAMBINO HAALAND AWAY 2026-27", team: "Norvegia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Norvege-Kit-Enfant-Exterieur-2026-2027-Haaland.jpg" },
  { name: "NORVEGIA COMPLETINO BAMBINO HOME 2026-27", team: "Norvegia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Norvege-Kit-Enfant-Domicile-2026-2027-1.jpg" },
  { name: "NORVEGIA COMPLETINO BAMBINO ODEGAARD AWAY 2026-27", team: "Norvegia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Norvege-Kit-Enfant-Exterieur-2026-2027-Odegaard.jpg" },
  { name: "NORVEGIA COMPLETINO BAMBINO AWAY 2026-27", team: "Norvegia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Norvege-Kit-Enfant-Exterieur-2026-2027-1.jpg" },
  { name: "NORVEGIA COMPLETINO BAMBINO SORLOTH HOME 2026-27", team: "Norvegia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Norvege-Kit-Enfant-Domicile-2026-2027-Sorloth.jpg" },
  { name: "NORVEGIA COMPLETINO BAMBINO ODEGAARD HOME 2026-27", team: "Norvegia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Norvege-Kit-Enfant-Domicile-2026-2027-Odegaard.jpg" },

  // Galatasaray
  { name: "GALATASARAY COMPLETINO BAMBINO AWAY 2026-27", team: "Galatasaray", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Galatasaray-Kit-Enfant-Exterieur-2026-2027.jpg" },
  { name: "GALATASARAY COMPLETINO BAMBINO HOME 2026-27", team: "Galatasaray", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Galatasaray-Domicile-2026-2027.jpg" },
  { name: "GALATASARAY COMPLETINO BAMBINO HOME 2025-26", team: "Galatasaray", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Galatasaray-Domicile-2025-2026.jpg" },

  // Arsenal
  { name: "ARSENAL COMPLETINO BAMBINO HOME 2025-26", team: "Arsenal", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Arsenal-Kit-Enfant-Domicile-2026-2027-1-800x800.jpg" },
  { name: "ARSENAL COMPLETINO BAMBINO AWAY 2025-26", team: "Arsenal", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Exterieur-Arsenal-2025-2026.jpg" },
  { name: "ARSENAL COMPLETINO BAMBINO AWAY 2024-25", team: "Arsenal", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Exterieur-Arsenal-2024-2025.jpg" },

  // Real Madrid
  { name: "REAL MADRID COMPLETINO BAMBINO HOME 2024-25", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Real-Madrid-Domicile-2024-2025.jpg" },
  { name: "REAL MADRID COMPLETINO BAMBINO MBAPPE HOME 2024-25", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Kit-Enfant-Real-Madrid-Domicile-2023-2024_6f19db75-d969-47b0-835b-45609c298bcb.jpg" },
  { name: "REAL MADRID COMPLETINO BAMBINO MBAPPE HOME 2025-26", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Real-Madrid-Domicile-2025-2026-Mbappe-2.jpg" },
  { name: "REAL MADRID COMPLETINO BAMBINO THIRD BLU 2025-26", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Real-Madrid-2025-2026-Third.jpg" },
  { name: "REAL MADRID COMPLETINO BAMBINO MBAPPE THIRD BLU 2025-26", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Real-Madrid-Third-2025-2026-Mbappe.jpg" },
  { name: "REAL MADRID COMPLETINO BAMBINO PORTIERE NERO 2025-26", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-noir-gardien-real-madrid-2025-2026-foot-sport.jpg" },
  { name: "REAL MADRID COMPLETINO BAMBINO AWAY 2024-25", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Real-Madrid-2024-2025-Exterieur.jpg" },
  { name: "REAL MADRID COMPLETINO BAMBINO MBAPPE AWAY 2024-25", team: "Real Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Real-Madrid-Exterieur-2024-2025-Mbappe_f4d7ed77-5b7a-4534-b3ea-f7a78ab2b0f7.jpg" },

  // Germany
  { name: "GERMANIA COMPLETINO BAMBINO AWAY EURO 2024", team: "Germania", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Allemagne-Exterieur-Euro-2024_fdad1634-3806-4087-96e1-c8911faded4a.jpg" },
  { name: "GERMANIA COMPLETINO BAMBINO HOME 2026-27", team: "Germania", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Allemagne-Domicile-2025-2026-1_cf7cd2e6-7828-4516-b404-a263eaeb1c22.jpg" },
  { name: "GERMANIA COMPLETINO BAMBINO AWAY 2026-27", team: "Germania", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Allemagne-Kit-Enfant-Exterieur-2026-2027_670da8f7-b345-4c29-a76c-037dfb0ecc0b.jpg" },
  { name: "GERMANIA COMPLETINO BAMBINO WIRTZ HOME 2026-27", team: "Germania", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Allemagne-Domicile-2026-2027-Wirtz-1.jpg" },
  { name: "GERMANIA COMPLETINO BAMBINO MUSIALA HOME 2026-27", team: "Germania", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Allemagne-Domicile-2026-2027-Musiala-1.jpg" },
  { name: "GERMANIA COMPLETINO BAMBINO KIMMICH HOME 2026-27", team: "Germania", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Allemagne-Domicile-2026-2027-Kimmich-1.jpg" },
  { name: "GERMANIA COMPLETINO BAMBINO WIRTZ AWAY 2026-27", team: "Germania", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Allemagne-Kit-Enfant-Exterieur-2026-2027-Wirtz-1.jpg" },

  // England
  { name: "INGHILTERRA COMPLETINO BAMBINO AWAY COPPA DEL MONDO 2026-27", team: "Inghilterra", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Angleterre-Coupe-du-Monde-Exterieur-2026-2027-1_39527f40-cf83-4845-92c1-c31bc032a68c.jpg" },
  { name: "INGHILTERRA COMPLETINO BAMBINO KANE AWAY 2026-27", team: "Inghilterra", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Angleterre-Exterieur-2026-2027-Kane-2.jpg" },
  { name: "INGHILTERRA COMPLETINO BAMBINO BELLINGHAM HOME 2026-27", team: "Inghilterra", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Angleterre-Domicile-2026-2027-Bellingham-1.jpg" },
  { name: "INGHILTERRA COMPLETINO BAMBINO HOME COPPA DEL MONDO 2026-27", team: "Inghilterra", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Angleterre-Coupe-du-Monde-Domicile-2026-2027-1_4a8730a3-642b-4f9d-8777-d977c142e6ec.jpg" },
  { name: "INGHILTERRA COMPLETINO BAMBINO SAKA AWAY 2026-27", team: "Inghilterra", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Angleterre-Exterieur-2026-2027-Saka-2.jpg" },
  { name: "INGHILTERRA COMPLETINO BAMBINO BELLINGHAM AWAY 2026-27", team: "Inghilterra", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Angleterre-Exterieur-2026-2027-Bellingham-2.jpg" },
  { name: "INGHILTERRA COMPLETINO BAMBINO KANE HOME 2026-27", team: "Inghilterra", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Angleterre-Domicile-2026-2027-Kane-1.jpg" },

  // Croatia
  { name: "CROAZIA COMPLETINO BAMBINO HOME 2026-27", team: "Croazia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Croatie-Kit-Enfant-Domicile-2026-2027.jpg" },
  { name: "CROAZIA COMPLETINO BAMBINO AWAY EURO 2024", team: "Croazia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Croatie-Exterieur-Euro-2024.jpg" },
  { name: "CROAZIA COMPLETINO BAMBINO HOME EURO 2024", team: "Croazia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Croatie-Domicile-Euro-2024.jpg" },

  // Napoli
  { name: "NAPOLI COMPLETINO BAMBINO HOME 2025-26", team: "Napoli", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Naples-Domicile-2025-2026.jpg" },

  // Inter Milan
  { name: "INTER MILAN COMPLETINO BAMBINO HOME 2024", team: "Inter Milan", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/MAILLOT-KIT-ENFANT-INTER-MILAN-DOMICILE-2023-2024.jpg" },
  { name: "INTER MILAN COMPLETINO BAMBINO HOME 2026-27", team: "Inter Milan", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Inter-Milan-Kit-Enfant-Domicile-2026-2027.jpg" },

  // Liverpool
  { name: "LIVERPOOL COMPLETINO BAMBINO HOME 2026-27", team: "Liverpool", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Liverpool-Kit-Enfant-Domicile-2026-2027.jpg" },

  // Manchester United
  { name: "MANCHESTER UNITED COMPLETINO BAMBINO HOME 2026-27", team: "Manchester United", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Manchester-United-Kit-Enfant-Domicile-2026-2027.jpg" },
  { name: "MANCHESTER UNITED COMPLETINO BAMBINO AMAD HOME 2026-27", team: "Manchester United", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Manchester-United-Kit-Enfant-Domicile-2026-2027-Amad.jpg" },
  { name: "MANCHESTER UNITED COMPLETINO BAMBINO CUNHA HOME 2026-27", team: "Manchester United", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Manchester-United-Kit-Enfant-Domicile-2026-2027-Cunha.jpg" },
  { name: "MANCHESTER UNITED COMPLETINO BAMBINO FERNANDES HOME 2026-27", team: "Manchester United", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Manchester-United-Kit-Enfant-Domicile-2026-2027-Fernandes.jpg" },

  // Atletico Madrid
  { name: "ATLETICO MADRID COMPLETINO BAMBINO THIRD 2024-25", team: "Atletico Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Atletico-Madrid-Third-2024-2025.jpg" },
  { name: "ATLETICO MADRID COMPLETINO BAMBINO HOME 2024-25", team: "Atletico Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Atletico-Madrid-2024-2025-Domicile.jpg" },
  { name: "ATLETICO MADRID COMPLETINO BAMBINO AWAY 2025-26", team: "Atletico Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Atletico-Madrid-Exterieur-2025-2026.jpg" },
  { name: "ATLETICO MADRID COMPLETINO BAMBINO HOME 2025-26", team: "Atletico Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Atletico-Madrid-Domicile-2025-2026-768x768.jpg" },
  { name: "ATLETICO MADRID COMPLETINO BAMBINO HOME 2026-27", team: "Atletico Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Atletico-Madrid-Kit-Enfant-Domicile-2026-2027.jpg" },
  { name: "ATLETICO MADRID COMPLETINO BAMBINO AWAY 2026-27", team: "Atletico Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Atletico-Madrid-Kit-Enfant-Exterieur-2026-2027.jpg" },
  { name: "ATLETICO MADRID COMPLETINO BAMBINO GRIEZMANN AWAY 2026-27", team: "Atletico Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Atletico-Madrid-Kit-Enfant-Exterieur-2026-2027-Griezmann.jpg" },
  { name: "ATLETICO MADRID COMPLETINO BAMBINO ALVAREZ AWAY 2026-27", team: "Atletico Madrid", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Atletico-Madrid-Kit-Enfant-Exterieur-2026-2027-Alvarez.jpg" },

  // Marseille
  { name: "MARSIGLIA COMPLETINO BAMBINO THIRD 2025-26", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-OM-Third-2025-2026.jpg" },
  { name: "MARSIGLIA COMPLETINO BAMBINO FOURTH ORO 2025-26", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-OM-Fourth-2025-2026_eb932c8a-d6ed-403a-b209-f83c45416296.jpg" },
  { name: "MARSIGLIA COMPLETINO BAMBINO 125 ANNIVERSARIO 2024-25", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-OM-125-ans-Anniversaire.jpg" },
  { name: "MARSIGLIA COMPLETINO BAMBINO AWAY 2025-26", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-OM-Exterieur-2025-2026.jpg" },
  { name: "MARSIGLIA COMPLETINO BAMBINO GREENWOOD FOURTH ORO 2025-26", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-OM-Fourth-2025-2026-Greenwood_da1ecfed-c097-485f-a59a-2732dddd7e70.jpg" },
  { name: "MARSIGLIA COMPLETINO BAMBINO AWAY 2026-27", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-OM-Exterieur-2026-2027.jpg" },
  { name: "MARSIGLIA COMPLETINO BAMBINO JUL D&P HOME 2025-26", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-D_P-Jul-Marseille-Domicile-2025-2026.jpg" },
  { name: "MARSIGLIA COMPLETINO BAMBINO JUL D&P AWAY 2025-26", team: "Marsiglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-D_P-Jul-Marseille-Exterieur-2025-2026.jpg" },

  // Tunisia
  { name: "TUNISIA COMPLETINO BAMBINO AWAY 2025-26", team: "Tunisia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Tunisie-Exterieur-2025-2026.jpg" },
  { name: "TUNISIA COMPLETINO BAMBINO HOME 2025-26", team: "Tunisia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Tunisie-Domicile-2025-2026-1.jpg" },

  // Jamaica
  { name: "GIAMAICA COMPLETINO BAMBINO BOB MARLEY AWAY 2026-27", team: "Giamaica", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Jamaique-X-Bob-Marley-Exterieur-2026-Bob-Marley-10-1.jpg" },

  // USA
  { name: "USA COMPLETINO BAMBINO HOME COPPA DEL MONDO 2026", team: "USA", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-USA-Domicile-2026-2027-1.png" },
  { name: "USA COMPLETINO BAMBINO AWAY COPPA DEL MONDO 2026", team: "USA", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-USA-Exterieur-2026-2027.jpg" },

  // Chelsea
  { name: "CHELSEA COMPLETINO BAMBINO HOME 2024-25", team: "Chelsea", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Chelsea-Domicile-2024-2025.jpg" },
  { name: "CHELSEA COMPLETINO BAMBINO AWAY 2025-26", team: "Chelsea", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Chelsea-Exterieur-2025-2026.jpg" },
  { name: "CHELSEA COMPLETINO BAMBINO HOME 2026-27", team: "Chelsea", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Chelsea-Kit-Enfant-Domicile-2026-2027.jpg" },

  // Tottenham
  { name: "TOTTENHAM COMPLETINO BAMBINO HOME 2026-27", team: "Tottenham", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Tottenham-Kit-Enfant-Domicile-2026-2027.jpg" },

  // AC Milan
  { name: "AC MILAN COMPLETINO BAMBINO HOME 2026-27", team: "AC Milan", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Milan-AC-Kit-Enfant-Domicile-2026-2027.jpg" },
  { name: "AC MILAN COMPLETINO BAMBINO MODRIC HOME 2026-27", team: "AC Milan", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Milan-AC-Domicile-2026-2027-Modric.jpg" },
  { name: "AC MILAN COMPLETINO BAMBINO PULISIC HOME 2026-27", team: "AC Milan", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Milan-AC-Domicile-2026-2027-Pulisic.jpg" },
  { name: "AC MILAN COMPLETINO BAMBINO RAFAEL LEAO HOME 2026-27", team: "AC Milan", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Milan-AC-Domicile-2026-2027-Rafael-Leao.jpg" },

  // BVB Dortmund
  { name: "BORUSSIA DORTMUND COMPLETINO BAMBINO HOME 2026-27", team: "Borussia Dortmund", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-BVB-Dortmund-Domicile-Kit-Enfant-2026-2027.jpg" },
  { name: "BORUSSIA DORTMUND COMPLETINO BAMBINO GUIRASSY HOME 2026-27", team: "Borussia Dortmund", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-BVB-Dortmund-Kit-Enfant-Domicile-2026-2027-Guirassy.jpg" },
  { name: "BORUSSIA DORTMUND COMPLETINO BAMBINO JOBE HOME 2026-27", team: "Borussia Dortmund", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-BVB-Dortmund-Kit-Enfant-Domicile-2026-2027-Jobe.jpg" },
  { name: "BORUSSIA DORTMUND COMPLETINO BAMBINO PORTIERE ARANCIO 2026-27", team: "Borussia Dortmund", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Dortmund-2026-2027-Gardien.jpg" },
  { name: "BORUSSIA DORTMUND COMPLETINO BAMBINO PORTIERE VIOLA 2026-27", team: "Borussia Dortmund", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-BVB-Dortmund-2026-2027-Gardien-Violet.jpg" },

  // Fiorentina
  { name: "FIORENTINA COMPLETINO BAMBINO HOME 2026-27", team: "Fiorentina", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Fiorentina-Domicile-2026-2027-1.jpg" },
  { name: "FIORENTINA COMPLETINO BAMBINO AWAY 2026-27", team: "Fiorentina", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Fiorentina-Exterieur-2026-2027-1.jpg" },

  // FC Porto
  { name: "FC PORTO COMPLETINO BAMBINO HOME 2026-27", team: "FC Porto", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-FC-Porto-Kit-Enfant-Domicile-2026-2027.jpg" },
  { name: "FC PORTO COMPLETINO BAMBINO AWAY 2026-27", team: "FC Porto", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-FC-Porto-Kit-Enfant-Exterieur-2026-2027.jpg" },
  { name: "FC PORTO COMPLETINO BAMBINO THIRD 2026-27", team: "FC Porto", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-FC-Porto-Kit-Enfant-Third-2026-2027.jpg" },

  // Benfica
  { name: "BENFICA COMPLETINO BAMBINO HOME 2024-25", team: "Benfica", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Benfica-Domicile-2024-2025-2_2.jpg" },
  { name: "BENFICA COMPLETINO BAMBINO HOME 2026-27", team: "Benfica", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Benfica-Kit-Enfant-Domicile-2026-2027.jpg" },

  // Ajax
  { name: "AJAX COMPLETINO BAMBINO THIRD 2026-27", team: "Ajax", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Ajax-Kit-Enfant-Third-2026-2027.jpg" },

  // Japan
  { name: "GIAPPONE COMPLETINO BAMBINO AWAY Y3 2024-25", team: "Giappone", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Japon-Exterieur-2024-2025-Y3.jpg" },
  { name: "GIAPPONE COMPLETINO BAMBINO HOME 2026-27", team: "Giappone", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Japon-Domicile-2026-2027_351ad132-7abc-43d5-a360-a70703ed84c9.jpg" },
  { name: "GIAPPONE COMPLETINO BAMBINO ENDO HOME 2026-27", team: "Giappone", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Japon-Domicile-2026-2027-Endo.jpg" },

  // Others
  { name: "ASTON VILLA COMPLETINO BAMBINO HOME 2026-27", team: "Aston Villa", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Aston-villa-Kit-Enfant-Domicile-2026-2027-1.jpg" },
  { name: "ITALIA COMPLETINO BAMBINO AWAY 2026-27", team: "Italia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-italie-exterieur-2025-2026-homme.jpg" },
  { name: "ITALIA COMPLETINO BAMBINO PORTIERE 2026-27", team: "Italia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-italie-kit-enfant-gardien-2026-2027.jpg" },
  { name: "POLONIA COMPLETINO BAMBINO HOME 2026-27", team: "Polonia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Pologne-Domicile-2026-2027.jpg" },
  { name: "GALLES COMPLETINO BAMBINO HOME 2026-27", team: "Galles", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Pays-de-Galles-Domicile-2026-2027-1.jpg" },
  { name: "PORTOGALLO COMPLETINO BAMBINO RAFA LEAO AWAY 2026-27", team: "Portogallo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Portugal-Exterieur-2026-2027-Rafa-Leao-1.jpg" },
  { name: "NIGERIA COMPLETINO BAMBINO HOME BIANCO 2026-27", team: "Nigeria", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-nigeria-kit-enfant-domicile-vert-2026-2027.jpg" },
  { name: "CANADA COMPLETINO BAMBINO HOME COPPA DEL MONDO 2026", team: "Canada", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Canada-Coupe-du-Monde-2026-1.jpg" },
  { name: "LEEDS UNITED COMPLETINO BAMBINO AWAY 2026-27", team: "Leeds United", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Leeds-United-Kit-Enfant-Exterieur-2026-2027.jpg" },
  { name: "BETIS SIVIGLIA COMPLETINO BAMBINO HOME 2026-27", team: "Betis Siviglia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Betis-Seville-Domicile-2026-2027-1.jpg" },
  { name: "FRANCOFORTE COMPLETINO BAMBINO HOME 2026-27", team: "Francoforte", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Frankfurt-Kit-Enfant-Domicile-2026-2027-1.jpg" },
  { name: "VALENCIA COMPLETINO BAMBINO HOME 2026-27", team: "Valencia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-FC-Valence-Kit-Enfant-Domicile-2026-2027-1.jpg" },
  { name: "JUVENTUS COMPLETINO BAMBINO HOME 2025-26 V2", team: "Juventus", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Juventus-Kit-Enfant-Domicile-2026-2027-800x800.jpg" },
  { name: "JUVENTUS COMPLETINO BAMBINO THIRD 2025-26", team: "Juventus", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Juventus-Third-2025-2026.jpg" },
  { name: "AS ROMA COMPLETINO BAMBINO HOME 2025-26", team: "AS Roma", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-AS-Roma-Domicile-2025-2026.jpg" },
  { name: "AS ROMA COMPLETINO BAMBINO AWAY 2024-25", team: "AS Roma", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-AS-Roma-Exterieur-2024-2025.jpg" },
  { name: "BAYER LEVERKUSEN COMPLETINO BAMBINO AWAY 2024-25", team: "Bayer Leverkusen", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Leverkusen-Exterieur-2024-2025.jpg" },
  { name: "LIPSIA COMPLETINO BAMBINO AWAY 2024-25", team: "Lipsia", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Red-Bull-Leipzig-Exterieur-2024-2025.jpg" },
  { name: "ATHLETIC BILBAO COMPLETINO BAMBINO HOME 2025-26", team: "Athletic Bilbao", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Athletic-Bilbao-Domicile-2025-2026-1.jpg" },
  { name: "ATHLETIC BILBAO COMPLETINO BAMBINO THIRD 2025-26", team: "Athletic Bilbao", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Athletic-Bilbao-Third-2025-2026-1.jpg" },
  { name: "FLAMENGO COMPLETINO BAMBINO HOME 2025-26", team: "Flamengo", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Flamengo-Domicile-2025-2026.jpg" },
  { name: "LILLE COMPLETINO BAMBINO GIROUD HOME 2025-26", team: "Lille", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-LOSC-Domicile-2025-2026-Olivier-Giroud-1.jpg" },
  { name: "SAINT ETIENNE COMPLETINO BAMBINO HOME VERDE 2025-26", team: "Saint Etienne", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/maillot-kit-enfant-saint-etienne-25-26.jpg" },
  { name: "SANTOS COMPLETINO BAMBINO NEYMAR HOME 2025-26", team: "Santos", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-Santos-Domicile-2025-2026-Neymar-JR.jpg" },
  { name: "LIONE COMPLETINO BAMBINO SULC AWAY 2026-27", team: "Lione", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-OL-Kit-Enfant-Exterieur-2026-2027-Sulc.jpg" },
  { name: "PSG COMPLETINO BAMBINO VITINHA HOME 2026-27", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Domicile-2026-2027-Vitinha.jpg" },
  { name: "PSG COMPLETINO BAMBINO FOURTH 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Jordan-Fourth-2025-2026.jpg" },
  { name: "PSG COMPLETINO BAMBINO VITINHA FOURTH 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Jordan-Fourth-2025-2026-Vitinha_1245a9e8-3bb2-47dc-b5f0-affa10a43386.jpg" },
  { name: "PSG COMPLETINO BAMBINO HOME 2024-25", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Domicile-2024-2025.jpg" },
  { name: "PSG COMPLETINO BAMBINO AWAY 2025-26", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Exterieur-2024-2025.jpg" },
  { name: "PSG COMPLETINO BAMBINO ZAIRE EMERY HOME 2026-27", team: "PSG", image: "https://cdn.shopify.com/s/files/1/0755/0497/6089/files/Maillot-Kit-Enfant-PSG-Domicile-2026-2027-Zaire-Emery.jpg" },
];

const sizes = ["BAMBINO S", "BAMBINO M", "BAMBINO L", "BAMBINO XL"];

async function main() {
  console.log("==========================================");
  console.log("  Completini Bambino Import - Part 2");
  console.log("==========================================\n");

  const category = await prisma.category.findFirst({
    where: { title: { equals: "COMPLETINI BAMBINO", mode: "insensitive" } },
  });

  if (!category) {
    console.error("Category not found!");
    process.exit(1);
  }

  console.log(`Found category (ID: ${category.id})\n`);

  const price = new Prisma.Decimal("49.99");
  let created = 0, skipped = 0;

  for (const kit of kidsKits) {
    const slug = generateSlug(kit.name);
    const existing = await prisma.product.findUnique({ where: { slug } });

    if (existing) {
      console.log(`Skip: ${kit.name.substring(0, 50)}...`);
      skipped++;
      continue;
    }

    console.log(`Creating: ${kit.name.substring(0, 50)}...`);
    const cloudinaryUrl = await uploadToCloudinary(kit.image);

    await prisma.product.create({
      data: {
        title: kit.name, slug,
        shortDescription: `Completino calcio bambino ${kit.team} - maglia + pantaloncini`,
        description: `Completino calcio per bambini ${kit.team}. Include maglia e pantaloncini. Replica di alta qualità.`,
        price, quantity: 100, isActive: true,
        tags: ["Completini Bambino", "Kids Kit", kit.team, "Football Kit"],
        categoryId: category.id,
        productImages: { create: [{ url: cloudinaryUrl, alt: kit.name, order: 0 }] },
        productVariants: { create: sizes.map((size, i) => ({ color: "Default", size, isDefault: i === 1 })) },
      },
    });
    created++;
  }

  console.log(`\n==========================================`);
  console.log(`  Import Complete!`);
  console.log(`==========================================`);
  console.log(`Created: ${created} | Skipped: ${skipped} | Total: ${kidsKits.length}`);
}

main().catch((e) => { console.error("Error:", e); process.exit(1); }).finally(() => prisma.$disconnect());
