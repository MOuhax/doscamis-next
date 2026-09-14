import { prisma } from "@/lib/prismaDB";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const productCount = await prisma.product.count();
    const categoryCount = await prisma.category.count();
    const variantCount = await prisma.productVariant.count();

    const sampleProducts = await prisma.product.findMany({
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        productVariants: {
          take: 1,
          select: { image: true }
        }
      }
    });

    return NextResponse.json({
      counts: {
        products: productCount,
        categories: categoryCount,
        variants: variantCount
      },
      sampleProducts
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
