import { getServerSession } from "next-auth";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminEmail } from "@/lib/admin";
import { parseProductInput, productError } from "@/lib/adminProducts";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prismaDB";
import { syncProductToAlgolia } from "@/lib/algolia";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!isAdminEmail(session?.user?.email)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const parsed = parseProductInput(await request.json());
    const product = await prisma.product.create({
      data: {
        ...parsed.product,
        productImages: { create: parsed.images },
        productVariants: { create: parsed.variants },
      },
      select: { id: true, slug: true },
    });
    revalidateTag("products", "max");
    revalidateTag("heroBanners", "max");
    revalidateTag("heroSliders", "max");
    revalidateTag("countdowns", "max");
    revalidatePath("/", "layout");
    await syncProductToAlgolia(product.id).catch((error) =>
      console.error("Algolia product sync failed", error),
    );
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Product creation failed", error);
    const failure = productError(error);
    return NextResponse.json({ error: failure.message }, { status: failure.status });
  }
}
