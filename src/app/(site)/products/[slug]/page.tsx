import ProductItem from "@/components/Common/ProductItem";
import ProductDetails, {
  ProductDetailsData,
} from "@/components/ProductDetails/ProductDetails";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/get-api-data/product";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product?.id) {
    return { title: "Product not found" };
  }

  const image = product.productImages?.[0]?.url
    || product.productVariants.find((variant) => variant.isDefault)?.image
    || product.productVariants[0]?.image;

  return {
    title: product.title,
    description: product.shortDescription,
    openGraph: {
      title: product.title,
      description: product.shortDescription,
      images: image ? [image] : [],
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product?.id || product.price === undefined) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(
    product.category?.title || "",
    product.tags,
    product.id,
    product.title
  );

  const productData: ProductDetailsData = {
    id: product.id,
    title: product.title,
    slug: product.slug,
    shortDescription: product.shortDescription,
    description: product.description,
    price: product.price,
    discountedPrice: product.discountedPrice,
    quantity: product.quantity,
    sku: product.sku,
    tags: product.tags,
    offers: product.offers,
    category: product.category,
    productVariants: product.productVariants,
    productImages: product.productImages || [],
    additionalInformation: product.additionalInformation,
    customAttributes: product.customAttributes,
    reviews: product.reviews.map((review) => ({
      ...review,
      createdAt: review.createdAt.toISOString(),
    })),
    reviewCount: product.reviewCount,
  };

  return (
    <>
      <ProductDetails product={productData} />

      {relatedProducts.length > 0 && (
        <section className="bg-white py-14 lg:py-20">
          <div className="w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
            <div className="mb-9">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-coral">
                Potrebbe interessarti
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
                Prodotti correlati
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {relatedProducts.slice(0, 4).map((item) => (
                <ProductItem key={item.id} item={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
