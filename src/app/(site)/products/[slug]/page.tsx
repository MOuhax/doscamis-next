import ProductItem from "@/components/Common/ProductItem";
import ProductDetails, {
  ProductDetailsData,
} from "@/components/ProductDetails/ProductDetails";
import ProductSchema from "@/components/SEO/ProductSchema";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/get-api-data/product";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/constants";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

// ISR: Revalidate every 60 seconds for fresh data while maintaining edge caching
// On-demand revalidation happens via admin API when products are updated
export const revalidate = 60;

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product?.id) {
    return { title: "Prodotto non trovato | 2TSKits" };
  }

  const image = product.productImages?.[0]?.url
    || product.productVariants.find((variant) => variant.isDefault)?.image
    || product.productVariants[0]?.image;

  const currentPrice = product.discountedPrice ?? product.price;
  const categoryName = product.category?.title || "Kit Calcio";

  // Generate rich meta description (120-160 chars)
  // Always generate a proper description, even if shortDescription exists but is too short
  const shortDesc = product.shortDescription?.trim() || "";
  const description = shortDesc.length >= 80
    ? shortDesc
    : `Acquista ${product.title} su 2TSKits. Maglia ${categoryName} replica di alta qualità a €${currentPrice.toFixed(2)}. Spedizione gratuita in Italia, reso facile. Taglie S-XXL disponibili.`;

  const canonicalUrl = `${SITE_URL}/products/${slug}`;

  return {
    title: `${product.title} | 2TSKits`,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${product.title} | 2TSKits`,
      description,
      url: canonicalUrl,
      siteName: "2TSKits",
      images: image ? [{ url: image, alt: product.title }] : [],
      type: "website", // Note: Next.js doesn't support og:type "product", but JSON-LD handles this
      locale: "it_IT",
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.title} | 2TSKits`,
      description,
      images: image ? [image] : [],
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
      <ProductSchema product={productData} siteUrl={SITE_URL} />
      <ProductDetails
        product={productData}
        patchUpsellEnabled={process.env.NEXT_PUBLIC_PATCH_UPSELL_ENABLED !== "false"}
      />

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
