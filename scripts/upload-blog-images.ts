import { v2 as cloudinary } from "cloudinary";
import * as dotenv from "dotenv";

dotenv.config();

// Initialize Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Blog images - CORRECTLY MATCHED to blog post content
const blogImages = [
  {
    slug: "maglia-croazia-2026-mondiali-adidas",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/croatia_2026_home_jersey.jpg",
    filename: "maglia-croazia-2026",
    description: "Croatia 2026 World Cup Home Kit",
  },
  {
    slug: "maglia-inter-third-kit-2026-27",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/inter_milan_26_27_third_jersey.jpg",
    filename: "inter-third-kit-2026",
    description: "Inter Milan 2026-27 Third Kit",
  },
  {
    slug: "maglie-calcio-retro-reissue-2026",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/sweden_1994_home_reissue_jersey.jpg",
    filename: "maglie-retro-2026",
    description: "Sweden 1994 Retro Reissue Jersey",
  },
  {
    slug: "auxerre-terza-maglia-2026-27-macron",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/auxerre_26_27_third_jersey.jpg",
    filename: "auxerre-third-2026",
    description: "Auxerre 2026-27 Third Kit",
  },
  {
    slug: "guida-taglie-maglie-calcio",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/ac_milan_26_27_home_jersey.jpg",
    filename: "guida-taglie",
    description: "AC Milan jersey for size guide article",
  },
  {
    slug: "migliori-maglie-serie-a-2026-27",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/napoli_26_27_home_jersey.jpg",
    filename: "serie-a-2026-27",
    description: "Napoli 2026-27 Home Kit for Serie A article",
  },
  {
    slug: "maglia-italia-2026-mondiali",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/italy_2026_adidas_home_kit.jpg",
    filename: "maglia-italia-2026",
    description: "Italy 2026 Home Kit",
  },
  {
    slug: "player-version-vs-replica-differenze",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/inter_milan_26_27_home_jersey.jpg",
    filename: "player-vs-replica",
    description: "Inter Milan jersey for comparison article",
  },
  {
    slug: "maglia-juventus-2026-27-collezione",
    sourceUrl: "https://www.footballshirtculture.com/images/2026/juventus_26_27_home_jersey.jpg",
    filename: "maglia-juventus-2026",
    description: "Juventus 2026-27 Home Kit",
  },
];

async function uploadImage(sourceUrl: string, filename: string, description: string): Promise<string | null> {
  try {
    console.log(`Uploading ${filename} (${description})...`);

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
  console.log("Using CORRECT images matched to blog content:\n");

  const results: Record<string, string> = {};

  for (const image of blogImages) {
    console.log(`\n[${image.slug}]`);
    const url = await uploadImage(image.sourceUrl, image.filename, image.description);
    if (url) {
      results[image.slug] = url;
    }
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.log("\n=== Upload Complete ===\n");
  console.log("Cloudinary URLs for blog posts:");
  console.log(JSON.stringify(results, null, 2));
}

main().catch(console.error);
