import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";
import * as dotenv from "dotenv";

dotenv.config();

// Initialize Cloudinary
cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Initialize Prisma
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

// Track progress
let uploaded = 0;
let skipped = 0;
let failed = 0;

// Upload image to Cloudinary
async function uploadToCloudinary(
  imageUrl: string,
  folder: string
): Promise<string | null> {
  try {
    // Skip if already on Cloudinary
    if (imageUrl.includes("cloudinary.com")) {
      skipped++;
      return imageUrl;
    }

    // Skip empty URLs
    if (!imageUrl || imageUrl.trim() === "") {
      skipped++;
      return null;
    }

    // Extract filename for public_id
    const urlParts = imageUrl.split("/");
    const filename = urlParts[urlParts.length - 1].split(".")[0];
    const publicId = `2tskits/${folder}/${filename}`;

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(imageUrl, {
      public_id: publicId,
      folder: "", // Already included in public_id
      overwrite: false, // Don't re-upload existing
      resource_type: "image",
      transformation: [
        { quality: "auto:best" },
        { fetch_format: "auto" },
      ],
    });

    uploaded++;
    return result.secure_url;
  } catch (error: any) {
    // If already exists, get the URL
    if (error.message?.includes("already exists")) {
      const urlParts = imageUrl.split("/");
      const filename = urlParts[urlParts.length - 1].split(".")[0];
      skipped++;
      return `https://res.cloudinary.com/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload/2tskits/${folder}/${filename}`;
    }

    failed++;
    console.error(`  Failed to upload ${imageUrl}: ${error.message}`);
    return null;
  }
}

// Migrate product variant images
async function migrateProductVariants() {
  console.log("\n=== Migrating Product Variant Images ===");

  const variants = await prisma.productVariant.findMany({
    where: {
      image: {
        contains: "2tskitsofficial.com",
      },
    },
    select: {
      id: true,
      image: true,
    },
  });

  console.log(`Found ${variants.length} variants with WooCommerce images`);

  let processed = 0;
  const batchSize = 10; // Process 10 at a time to avoid rate limits

  for (let i = 0; i < variants.length; i += batchSize) {
    const batch = variants.slice(i, i + batchSize);

    await Promise.all(
      batch.map(async (variant) => {
        const newUrl = await uploadToCloudinary(variant.image, "products");

        if (newUrl && newUrl !== variant.image) {
          await prisma.productVariant.update({
            where: { id: variant.id },
            data: { image: newUrl },
          });
        }
      })
    );

    processed += batch.length;
    if (processed % 100 === 0 || processed === variants.length) {
      console.log(`  Progress: ${processed}/${variants.length} variants`);
    }
  }
}

// Migrate category images
async function migrateCategoryImages() {
  console.log("\n=== Migrating Category Images ===");

  const categories = await prisma.category.findMany({
    where: {
      OR: [
        { image: { contains: "2tskitsofficial.com" } },
        { img: { contains: "2tskitsofficial.com" } },
      ],
    },
    select: {
      id: true,
      image: true,
      img: true,
    },
  });

  console.log(`Found ${categories.length} categories with WooCommerce images`);

  for (const category of categories) {
    const updates: { image?: string; img?: string } = {};

    if (category.image?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(category.image, "categories");
      if (newUrl) updates.image = newUrl;
    }

    if (category.img?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(category.img, "categories");
      if (newUrl) updates.img = newUrl;
    }

    if (Object.keys(updates).length > 0) {
      await prisma.category.update({
        where: { id: category.id },
        data: updates,
      });
    }
  }
}

// Migrate hero banner images
async function migrateHeroBannerImages() {
  console.log("\n=== Migrating Hero Banner Images ===");

  const banners = await prisma.heroBanner.findMany({
    where: {
      image: { contains: "2tskitsofficial.com" },
    },
    select: {
      id: true,
      image: true,
    },
  });

  console.log(`Found ${banners.length} hero banners with WooCommerce images`);

  for (const banner of banners) {
    const newUrl = await uploadToCloudinary(banner.image, "banners");
    if (newUrl && newUrl !== banner.image) {
      await prisma.heroBanner.update({
        where: { id: banner.id },
        data: { image: newUrl },
      });
    }
  }
}

// Migrate hero slider images
async function migrateHeroSliderImages() {
  console.log("\n=== Migrating Hero Slider Images ===");

  const sliders = await prisma.heroSlider.findMany({
    where: {
      image: { contains: "2tskitsofficial.com" },
    },
    select: {
      id: true,
      image: true,
    },
  });

  console.log(`Found ${sliders.length} hero sliders with WooCommerce images`);

  for (const slider of sliders) {
    const newUrl = await uploadToCloudinary(slider.image, "sliders");
    if (newUrl && newUrl !== slider.image) {
      await prisma.heroSlider.update({
        where: { id: slider.id },
        data: { image: newUrl },
      });
    }
  }
}

// Migrate countdown images
async function migrateCountdownImages() {
  console.log("\n=== Migrating Countdown Images ===");

  const countdowns = await prisma.countdown.findMany({
    where: {
      OR: [
        { image: { contains: "2tskitsofficial.com" } },
        { countdownImage: { contains: "2tskitsofficial.com" } },
      ],
    },
    select: {
      id: true,
      image: true,
      countdownImage: true,
    },
  });

  console.log(`Found ${countdowns.length} countdowns with WooCommerce images`);

  for (const countdown of countdowns) {
    const updates: { image?: string; countdownImage?: string } = {};

    if (countdown.image?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(countdown.image, "countdowns");
      if (newUrl) updates.image = newUrl;
    }

    if (countdown.countdownImage?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(countdown.countdownImage, "countdowns");
      if (newUrl) updates.countdownImage = newUrl;
    }

    if (Object.keys(updates).length > 0) {
      await prisma.countdown.update({
        where: { id: countdown.id },
        data: updates,
      });
    }
  }
}

// Migrate SEO settings images
async function migrateSeoSettingImages() {
  console.log("\n=== Migrating SEO Setting Images ===");

  const seoSettings = await prisma.seoSetting.findMany({
    where: {
      OR: [
        { ogImage: { contains: "2tskitsofficial.com" } },
        { metaImage: { contains: "2tskitsofficial.com" } },
        { favicon: { contains: "2tskitsofficial.com" } },
      ],
    },
    select: {
      id: true,
      ogImage: true,
      metaImage: true,
      favicon: true,
    },
  });

  console.log(`Found ${seoSettings.length} SEO settings with WooCommerce images`);

  for (const seo of seoSettings) {
    const updates: { ogImage?: string; metaImage?: string; favicon?: string } = {};

    if (seo.ogImage?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(seo.ogImage, "seo");
      if (newUrl) updates.ogImage = newUrl;
    }

    if (seo.metaImage?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(seo.metaImage, "seo");
      if (newUrl) updates.metaImage = newUrl;
    }

    if (seo.favicon?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(seo.favicon, "seo");
      if (newUrl) updates.favicon = newUrl;
    }

    if (Object.keys(updates).length > 0) {
      await prisma.seoSetting.update({
        where: { id: seo.id },
        data: updates,
      });
    }
  }
}

// Migrate header settings images
async function migrateHeaderSettingImages() {
  console.log("\n=== Migrating Header Setting Images ===");

  const headerSettings = await prisma.headerSetting.findMany({
    where: {
      OR: [
        { headerLogo: { contains: "2tskitsofficial.com" } },
        { emailLogo: { contains: "2tskitsofficial.com" } },
      ],
    },
    select: {
      id: true,
      headerLogo: true,
      emailLogo: true,
    },
  });

  console.log(`Found ${headerSettings.length} header settings with WooCommerce images`);

  for (const header of headerSettings) {
    const updates: { headerLogo?: string; emailLogo?: string } = {};

    if (header.headerLogo?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(header.headerLogo, "branding");
      if (newUrl) updates.headerLogo = newUrl;
    }

    if (header.emailLogo?.includes("2tskitsofficial.com")) {
      const newUrl = await uploadToCloudinary(header.emailLogo, "branding");
      if (newUrl) updates.emailLogo = newUrl;
    }

    if (Object.keys(updates).length > 0) {
      await prisma.headerSetting.update({
        where: { id: header.id },
        data: updates,
      });
    }
  }
}

// Main migration function
async function main() {
  console.log("==========================================");
  console.log("  Image Migration: WooCommerce → Cloudinary");
  console.log("==========================================");
  console.log(`Cloud: ${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}`);
  console.log("");

  try {
    await migrateProductVariants();
    await migrateCategoryImages();
    await migrateHeroBannerImages();
    await migrateHeroSliderImages();
    await migrateCountdownImages();
    await migrateSeoSettingImages();
    await migrateHeaderSettingImages();

    console.log("\n==========================================");
    console.log("  Migration Complete!");
    console.log("==========================================");
    console.log(`Uploaded: ${uploaded}`);
    console.log(`Skipped:  ${skipped}`);
    console.log(`Failed:   ${failed}`);
    console.log("");
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
