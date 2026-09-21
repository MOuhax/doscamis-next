import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";
import * as dotenv from "dotenv";
import { PATCH_CATEGORIES } from "../src/lib/patches";

dotenv.config({ path: ".env.local" });
dotenv.config();

const FOLDER = "2tskits/patches";

function configureCloudinary() {
  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();
  const parsed = cloudinaryUrl ? new URL(cloudinaryUrl) : null;
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || parsed?.hostname;
  const apiKey = process.env.CLOUDINARY_API_KEY || (parsed ? decodeURIComponent(parsed.username) : undefined);
  const apiSecret = process.env.CLOUDINARY_API_SECRET || (parsed ? decodeURIComponent(parsed.password) : undefined);

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials are not configured.");
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
  return cloudName;
}

async function uploadPatch(slug: string, image: string) {
  const publicId = `${FOLDER}/${slug}`;
  try {
    const result = await cloudinary.uploader.upload(image, {
      public_id: publicId,
      overwrite: false,
      resource_type: "image",
      unique_filename: false,
      use_filename: false,
    });
    return { slug, url: result.secure_url, publicId, uploaded: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (!/already exists/i.test(message)) throw error;
    const existing = await cloudinary.api.resource(publicId) as UploadApiResponse;
    return { slug, url: existing.secure_url, publicId, uploaded: false };
  }
}

async function main() {
  const cloudName = configureCloudinary();
  const patches = PATCH_CATEGORIES.flatMap((category) => category.patches);
  const results: Awaited<ReturnType<typeof uploadPatch>>[] = [];

  console.log(`Uploading ${patches.length} patch images to Cloudinary cloud ${cloudName}...`);
  for (let start = 0; start < patches.length; start += 5) {
    const batch = patches.slice(start, start + 5);
    const uploaded = await Promise.all(batch.map((patch) => uploadPatch(patch.slug, patch.image)));
    results.push(...uploaded);
    console.log(`Processed ${Math.min(start + batch.length, patches.length)}/${patches.length}`);
  }

  console.log("PATCH_CLOUDINARY_MAP_START");
  console.log(JSON.stringify(Object.fromEntries(results.map((result) => [result.slug, result.url])), null, 2));
  console.log("PATCH_CLOUDINARY_MAP_END");
  console.log(`Uploaded: ${results.filter((result) => result.uploaded).length}`);
  console.log(`Already present: ${results.filter((result) => !result.uploaded).length}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
