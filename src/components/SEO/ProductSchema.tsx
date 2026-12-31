import { englishTitle, productDescription, spanishTitle } from "@/i18n/catalogue";
import type { Locale } from "@/i18n/routes";
import { getProductSeoDescription, getProductSeoTitle } from "@/lib/productSeo";

type Review = {
  id: string;
  name: string;
  comment: string;
  ratings: number;
  createdAt: string;
};

type ProductSchemaProps = {
  product: {
    id: string;
    title: string;
    slug: string;
    shortDescription: string;
    description: string | null;
    price: number;
    discountedPrice: number | null;
    quantity: number;
    sku: string | null;
    category: { title: string; slug: string } | null;
    productImages: { url: string; alt: string | null }[];
    reviews: Review[];
    reviewCount: number;
  };
  siteUrl: string;
  locale?: Locale;
};

export default function ProductSchema({ product, siteUrl, locale }: ProductSchemaProps) {
  const currentPrice = product.discountedPrice ?? product.price;
  const name = locale === "en" ? englishTitle(product.title) : getProductSeoTitle(product.title, product.category?.slug);
  const images = product.productImages.map((img) => img.url.startsWith("/") ? new URL(img.url, siteUrl).href : img.url);
  const description = locale === "en"
    ? productDescription(product.title)
    : getProductSeoDescription(product.title, currentPrice, product.category?.slug, product.description);

  // Calculate average rating
  const avgRating = product.reviews.length > 0
    ? product.reviews.reduce((sum, r) => sum + r.ratings, 0) / product.reviews.length
    : null;

  // Build Product schema
  const productSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: images.length > 0 ? images : undefined,
    sku: product.sku || product.id,
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: "EUR",
      price: currentPrice.toFixed(2),
      availability: product.quantity > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        name: locale === "en" ? "Returns for non-personalised items" : "Devolución de artículos sin personalizar",
        applicableCountry: "ES",
        merchantReturnLink: `${siteUrl}/resi-e-rimborsi`,
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 14,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
      },
      seller: {
        "@type": "Organization",
        name: "DosCamis",
      },
    },
  };

  // Add original price if discounted
  if (product.discountedPrice && product.discountedPrice < product.price) {
    (productSchema.offers as Record<string, unknown>).priceSpecification = {
      "@type": "PriceSpecification",
      price: currentPrice.toFixed(2),
      priceCurrency: "EUR",
      valueAddedTaxIncluded: true,
    };
  }

  // Add aggregate rating if reviews exist
  if (avgRating !== null && product.reviewCount > 0) {
    productSchema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: avgRating.toFixed(1),
      reviewCount: product.reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  // Add individual reviews (max 5 for schema)
  if (product.reviews.length > 0) {
    productSchema.review = product.reviews.slice(0, 5).map((review) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: review.name,
      },
      datePublished: review.createdAt.split("T")[0],
      reviewBody: review.comment,
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.ratings,
        bestRating: 5,
        worstRating: 1,
      },
    }));
  }

  // Build BreadcrumbList schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: locale === "en" ? "Home" : "Inicio",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: locale === "en" ? "Products" : "Productos",
        item: `${siteUrl}/products`,
      },
      ...(product.category
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: locale === "en" ? englishTitle(product.category.title) : spanishTitle(product.category.title),
              item: `${siteUrl}/categories/${product.category.slug}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name,
              item: `${siteUrl}/products/${product.slug}`,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name,
              item: `${siteUrl}/products/${product.slug}`,
            },
          ]),
    ],
  };

  // Use regular script tags to ensure JSON-LD is in initial HTML for Googlebot
  return (
    <>
      <script
        id="product-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema).replace(/</g, "\\u003c") }}
      />
      <script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
