import { Prisma } from "@prisma/client";
import { generateSlug } from "@/utils/slugGenerate";

type ProductInput = Record<string, unknown>;

const cleanText = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const cleanList = (value: unknown, maxItems = 30) =>
  (Array.isArray(value) ? value : [])
    .map((item) => cleanText(item, 300))
    .filter(Boolean)
    .slice(0, maxItems);

const cleanMoney = (value: unknown, required = false) => {
  if ((value === "" || value === null || value === undefined) && !required) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error("Prices must be valid positive numbers.");
  return new Prisma.Decimal(parsed.toFixed(2));
};

export function parseProductInput(body: ProductInput) {
  const title = cleanText(body.title, 200);
  const slug = generateSlug(cleanText(body.slug, 220) || title);
  const shortDescription = cleanText(body.shortDescription, 500);
  const quantity = Number(body.quantity);
  const categoryId = body.categoryId === "" || body.categoryId === null || body.categoryId === undefined
    ? null
    : Number(body.categoryId);

  if (!title || !slug || !shortDescription) {
    throw new Error("Title, slug, and short description are required.");
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    throw new Error("Stock must be a whole number of zero or more.");
  }
  if (categoryId !== null && (!Number.isInteger(categoryId) || categoryId < 1)) {
    throw new Error("Please choose a valid category.");
  }

  const images = (Array.isArray(body.images) ? body.images : [])
    .map((image, index) => {
      const entry = image && typeof image === "object" ? image as Record<string, unknown> : {};
      const url = cleanText(entry.url, 2000);
      return url ? { url, alt: cleanText(entry.alt, 300) || title, order: index } : null;
    })
    .filter((image): image is { url: string; alt: string; order: number } => Boolean(image))
    .slice(0, 20);

  const variants = (Array.isArray(body.variants) ? body.variants : [])
    .map((variant) => {
      const entry = variant && typeof variant === "object" ? variant as Record<string, unknown> : {};
      const color = cleanText(entry.color, 100);
      const size = cleanText(entry.size, 100);
      if (!color && !size) return null;
      return {
        color: color || "Default",
        size: size || "One size",
        image: cleanText(entry.image, 2000) || null,
        isDefault: Boolean(entry.isDefault),
      };
    })
    .filter((variant): variant is { color: string; size: string; image: string | null; isDefault: boolean } => Boolean(variant))
    .slice(0, 100);

  if (variants.length > 0 && !variants.some((variant) => variant.isDefault)) {
    variants[0].isDefault = true;
  }
  let foundDefault = false;
  variants.forEach((variant) => {
    if (variant.isDefault && !foundDefault) foundDefault = true;
    else if (variant.isDefault) variant.isDefault = false;
  });

  return {
    product: {
      title,
      slug,
      isActive: body.isActive !== false,
      shortDescription,
      description: cleanText(body.description, 20000) || null,
      body: cleanText(body.body, 40000) || null,
      price: cleanMoney(body.price, true)!,
      discountedPrice: cleanMoney(body.discountedPrice),
      quantity,
      sku: cleanText(body.sku, 100) || null,
      tags: cleanList(body.tags),
      offers: cleanList(body.offers),
      categoryId,
    },
    images,
    variants,
  };
}

export function productError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return { message: "That slug is already used by another product.", status: 409 };
  }
  if (error instanceof Error && (
    error.message.startsWith("Title,") ||
    error.message.startsWith("Stock") ||
    error.message.startsWith("Prices") ||
    error.message.startsWith("Please choose")
  )) return { message: error.message, status: 400 };
  return { message: "The product could not be saved.", status: 500 };
}
