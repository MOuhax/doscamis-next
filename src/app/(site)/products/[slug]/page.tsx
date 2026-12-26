import { cache } from "react";
import { optionalCatalogueRead, readCatalogue } from "@/lib/readCatalogue";
import { productCard } from "@/lib/productCard";
import { languages } from "@/i18n/routes";
import { englishTitle, productDescription } from "@/i18n/catalogue";
import { messages } from "@/i18n/messages";
import ProductItem from "@/components/Common/ProductItem";
import ProductDetails, {
  ProductDetailsData,
} from "@/components/ProductDetails/ProductDetails";
import ProductSchema from "@/components/SEO/ProductSchema";
import {
  getCounterpart,
  getProductBySlug,
  getRelatedProducts,
} from "@/get-api-data/product";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/constants";
import { isKidsProduct } from "@/utils/kids";
import { getProductSeoDescription, getProductSeoTitle } from "@/lib/productSeo";

// Share the same read and retry budget between metadata and the page.
const loadProduct = cache((slug: string) => readCatalogue(() => getProductBySlug(slug)));

type ProductPageProps = {
  params: Promise<{ locale?: string; slug: string }>;
};

// ISR: Revalidate every 60 seconds for fresh data while maintaining edge caching
// On-demand revalidation happens via admin API when products are updated
export const revalidate = 60;

// An empty list still opts the route into ISR: each product is rendered on its first
// visit and then served from cache, without building ~1,400 pages on every deploy
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug, locale: language } = await params;
  const locale = language === "en" ? "en" : "it";
  const product = await loadProduct(slug);

  if (!product?.id) {
    return { title: locale === "en" ? "Product not found | 2TSKits" : "Prodotto non trovato | 2TSKits" };
  }

  const image = product.productImages?.[0]?.url
    || product.productVariants.find((variant) => variant.isDefault)?.image
    || product.productVariants[0]?.image;

  const currentPrice = product.discountedPrice ?? product.price;
  const categorySlug = product.category?.slug;

  // Search title leads with the Italian product word ("Maglia Lecce Home 2026/27");
  // the visible product name stays as entered in the admin
  const seoTitle = `${locale === "en" ? englishTitle(product.title) : getProductSeoTitle(product.title, categorySlug)} | 2TSKits`;

  // Always generate a proper description, even if shortDescription exists but is too short
  const shortDesc = product.shortDescription?.trim() || "";
  const description = locale === "en" ? productDescription(product.title) : shortDesc.length >= 80
    ? shortDesc
    : getProductSeoDescription(product.title, currentPrice, categorySlug);

  const italianUrl = `${SITE_URL}/products/${slug}`;

  const canonicalUrl = languages(italianUrl)[locale];
  return {
    title: seoTitle,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: languages(italianUrl),
    },
    openGraph: {
      title: seoTitle,
      description,
      url: canonicalUrl,
      siteName: "2TSKits",
      images: image ? [{ url: image, alt: locale === "en" ? englishTitle(product.title) : product.title }] : [],
      type: "website", // Note: Next.js doesn't support og:type "product", but JSON-LD handles this
      locale: locale === "en" ? "en_GB" : "it_IT",
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description,
      images: image ? [image] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug, locale: language } = await params;
  const locale = language === "en" ? "en" : "it";
  const copy = messages[locale];
  const product = await loadProduct(slug);

  if (!product?.id || product.price === undefined) {
    notFound();
  }

  const [relatedProducts, counterpart] = await Promise.all([
    optionalCatalogueRead(
      getRelatedProducts(product.category?.title || "", product.tags, product.id, product.title, isKidsProduct(product)),
      []
    ),
    optionalCatalogueRead(getCounterpart(product), null),
  ]);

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
      <ProductSchema product={productData} siteUrl={locale === "en" ? SITE_URL + "/en" : SITE_URL} locale={locale} />
      <ProductDetails
        // Switching adult/kids is a new product: start with its own size, photos and price
        key={product.id}
        product={productData}
        counterpart={counterpart}
        patchUpsellEnabled={process.env.NEXT_PUBLIC_PATCH_UPSELL_ENABLED !== "false"}
      />

      {relatedProducts.length > 0 && (
        <section className="bg-white py-14 lg:py-20">
          <div className="w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
            <div className="mb-9">
              
              <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
                {copy.relatedProducts}
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {relatedProducts.slice(0, 4).map((item) => (
                <ProductItem key={item.id} item={productCard(item)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
