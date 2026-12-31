import { cache } from "react";
import { optionalCatalogueRead, readCatalogue } from "@/lib/readCatalogue";
import { languages } from "@/i18n/routes";
import { englishTitle, productDescription } from "@/i18n/catalogue";
import ProductDetails, {
  ProductDetailsData,
} from "@/components/ProductDetails/ProductDetails";
import ProductSchema from "@/components/SEO/ProductSchema";
import {
  getProductBySlug,
  getBundleProducts,
} from "@/get-api-data/product";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/constants";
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
  const locale = language === "en" ? "en" : "es";
  const product = await loadProduct(slug);

  if (!product?.id) {
    return { title: locale === "en" ? "Product not found | DosCamis" : "Producto no encontrado | DosCamis" };
  }

  const imagePath = product.productImages?.[0]?.url
    || product.productVariants.find((variant) => variant.isDefault)?.image
    || product.productVariants[0]?.image;
  const image = imagePath?.startsWith("/") ? new URL(imagePath, SITE_URL).href : imagePath;

  const currentPrice = product.discountedPrice ?? product.price;
  const categorySlug = product.category?.slug;

  const name = locale === "en" ? englishTitle(product.title) : getProductSeoTitle(product.title, categorySlug);
  const seoTitle = `${name} | DosCamis`;
  const description = locale === "en"
    ? productDescription(product.title)
    : getProductSeoDescription(product.title, currentPrice, categorySlug, product.description);

  const baseUrl = `${SITE_URL}/products/${slug}`;

  const canonicalUrl = languages(baseUrl)[locale];
  return {
    metadataBase: new URL(SITE_URL),
    title: seoTitle,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: languages(baseUrl),
    },
    openGraph: {
      title: seoTitle,
      description,
      url: canonicalUrl,
      siteName: "DosCamis",
      images: image ? [{ url: image, alt: name }] : [],
      type: "website", // Note: Next.js doesn't support og:type "product", but JSON-LD handles this
      locale: locale === "en" ? "en_GB" : "es_ES",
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
  const locale = language === "en" ? "en" : "es";
  const product = await loadProduct(slug);

  if (!product?.id || product.price === undefined) {
    notFound();
  }

  const bundleProducts = await optionalCatalogueRead(
    getBundleProducts(product.title, product.slug, product.category?.slug),
    []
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
      <ProductSchema product={productData} siteUrl={locale === "en" ? SITE_URL + "/en" : SITE_URL} locale={locale} />
      <ProductDetails
        key={product.id}
        product={productData}
        bundleProducts={bundleProducts}
        patchUpsellEnabled={process.env.NEXT_PUBLIC_PATCH_UPSELL_ENABLED !== "false"}
      />
    </>
  );
}
