import { getServerSession } from "next-auth";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/admin";
import { parseProductInput, productError } from "@/lib/adminProducts";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";
import { removeProductFromAlgolia, syncProductToAlgolia } from "@/lib/algolia";

async function authorized() {
  const session = await getServerSession(authOptions);
  return isAdminEmail(session?.user?.email);
}

function refreshProducts(slug?: string) {
  // Revalidate cache tags with "max" profile (longest TTL)
  revalidateTag("products", "max");
  revalidateTag("heroBanners", "max");
  revalidateTag("heroSliders", "max");
  revalidateTag("countdowns", "max");
  // Revalidate paths for ISR pages
  revalidatePath("/", "layout");
  revalidatePath("/shop");
  revalidatePath("/categories");
  // Revalidate specific product page for immediate update
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await authorized()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;

  try {
    const body = await request.json();
    if (Object.keys(body).length === 1 && typeof body.isActive === "boolean") {
      const product = await prisma.product.update({ where: { id }, data: { isActive: body.isActive }, select: { id: true, slug: true, isActive: true } });
      refreshProducts(product.slug);
      await syncProductToAlgolia(product.id).catch((error) =>
        console.error("Algolia product sync failed", error),
      );
      return NextResponse.json({ product });
    }

    const parsed = parseProductInput(body);
    const product = await prisma.$transaction(async (tx) => {
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productVariant.deleteMany({ where: { productId: id } });
      return tx.product.update({
        where: { id },
        data: {
          ...parsed.product,
          productImages: { create: parsed.images },
          productVariants: { create: parsed.variants },
        },
        select: { id: true, slug: true },
      });
    });
    refreshProducts(product.slug);
    await syncProductToAlgolia(product.id).catch((error) =>
      console.error("Algolia product sync failed", error),
    );
    return NextResponse.json({ product });
  } catch (error) {
    console.error("Product update failed", error);
    const failure = productError(error);
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await authorized()) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    refreshProducts();
    await removeProductFromAlgolia(id).catch((error) =>
      console.error("Algolia product removal failed", error),
    );
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Product deletion failed", error);
    return NextResponse.json({ error: "The product could not be deleted." }, { status: 500 });
  }
}
