import { getServerSession } from "next-auth";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/admin";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const source = await prisma.product.findUnique({
    where: { id },
    include: { productImages: true, productVariants: true, additionalInformation: true, customAttributes: { include: { attributeValues: true } } },
  });
  if (!source) return NextResponse.json({ error: "Product not found" }, { status: 404 });

  try {
    const baseSlug = `${source.slug}-copy`;
    let slug = baseSlug;
    let suffix = 2;
    while (await prisma.product.findUnique({ where: { slug }, select: { id: true } })) slug = `${baseSlug}-${suffix++}`;

    const product = await prisma.product.create({
      data: {
        title: `${source.title} (Copy)`, slug, isActive: false,
        shortDescription: source.shortDescription, description: source.description, body: source.body,
        price: source.price, discountedPrice: source.discountedPrice, quantity: source.quantity,
        sku: source.sku ? `${source.sku}-COPY` : null, tags: source.tags, offers: source.offers, categoryId: source.categoryId,
        productImages: { create: source.productImages.map(({ url, alt, order }) => ({ url, alt, order })) },
        productVariants: { create: source.productVariants.map(({ color, size, image, isDefault }) => ({ color, size, image, isDefault })) },
        additionalInformation: { create: source.additionalInformation.map(({ name, description }) => ({ name, description })) },
        customAttributes: { create: source.customAttributes.map((attribute) => ({ attributeName: attribute.attributeName, attributeValues: { create: attribute.attributeValues.map(({ title }) => ({ title })) } })) },
      },
      select: { id: true },
    });
    revalidateTag("products", "max");
    revalidatePath("/admin/products");
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Product duplication failed", error);
    return NextResponse.json({ error: "The product could not be duplicated." }, { status: 500 });
  }
}
