import { v2 as cloudinary } from "cloudinary";
import * as dotenv from "dotenv";

dotenv.config();

// Initialize Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Blog images to upload from Football Shirt Culture
const blogImages = [
  {
    slug: "maglia-croazia-2026-mondiali-adidas",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/croatia_2026_home_jersey.webp",
    filename: "maglia-croazia-2026",
  },
  {
    slug: "maglia-inter-third-kit-2026-27",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/inter_milan_26_27_third_jersey.webp",
    filename: "inter-third-kit-2026",
  },
  {
    slug: "maglie-calcio-retro-reissue-2026",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/sweden_1994_home_reissue_jersey.webp",
    filename: "maglie-retro-2026",
  },
  {
    slug: "auxerre-terza-maglia-2026-27-macron",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/auxerre_26_27_third_jersey.webp",
    filename: "auxerre-third-2026",
  },
  {
    slug: "guida-taglie-maglie-calcio",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/malaysia_26_27_home_jersey.webp",
    filename: "guida-taglie",
  },
  {
    slug: "migliori-maglie-serie-a-2026-27",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/inter_milan_26_27_third_jersey.webp",
    filename: "serie-a-2026-27",
  },
  {
    slug: "maglia-italia-2026-mondiali",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/croatia_2026_away_jersey.webp",
    filename: "maglia-italia-2026",
  },
  {
    slug: "player-version-vs-replica-differenze",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/malaysia_26_27_away_jersey.webp",
    filename: "player-vs-replica",
  },
  {
    slug: "maglia-juventus-2026-27-collezione",
    sourceUrl: "https://www.footballshirtculture.com/media/plg_jspeed/cache/images/armenia_26_27_away_jersey.webp",
    filename: "maglia-juventus-2026",
  },
];

async function uploadImage(sourceUrl: string, filename: string): Promise<string | null> {
  try {
    console.log(`Uploading ${filename}...`);

    const publicId = `2tskits/blog/${filename}`;

    const result = await cloudinary.uploader.upload(sourceUrl, {
      public_id: publicId,
      folder: "",
      overwrite: true,
      resource_type: "image",
      transformation: [
        { width: 1200, height: 675, crop: "fill", gravity: "center" },
        { quality: "auto:best" },
        { fetch_format: "auto" },
      ],
    });

    console.log(`✓ Uploaded: ${result.secure_url}`);
    return result.secure_url;
  } catch (error) {
    console.error(`✗ Failed to upload ${filename}:`, error);
    return null;
  }
}

async function main() {
  console.log("Starting blog image upload to Cloudinary...\n");

  const results: Record<string, string> = {};

  for (const image of blogImages) {
    const url = await uploadImage(image.sourceUrl, image.filename);
    if (url) {
      results[image.slug] = url;
    }
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log("\n=== Upload Complete ===\n");
  console.log("Cloudinary URLs for blog posts:");
  console.log(JSON.stringify(results, null, 2));

  console.log("\n=== Update blog.ts with these URLs ===");
  for (const [slug, url] of Object.entries(results)) {
    console.log(`${slug}: "${url}"`);
  }
}

main().catch(console.error);
