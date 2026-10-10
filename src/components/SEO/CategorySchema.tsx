type Product = {
  id: string;
  title: string;
  slug: string;
  price: number;
  discountedPrice: number | null;
  quantity?: number;
  productImages: { url: string; alt: string | null }[];
};

type CategorySchemaProps = {
  category: {
    title: string;
    slug: string;
    description?: string | null;
  };
  products: Product[];
  siteUrl: string;
};

export default function CategorySchema({
  category,
  products,
  siteUrl,
}: CategorySchemaProps) {
  // CollectionPage schema
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.title,
    description:
      category.description ||
      `Scopri tutti i prodotti della collezione ${category.title} su 2TSKits.`,
    url: `${siteUrl}/categories/${category.slug}`,
    isPartOf: {
      "@id": `${siteUrl}/#website`,
    },
    about: {
      "@type": "Thing",
      name: category.title,
    },
    numberOfItems: products.length,
  };

  // ItemList schema for product listing
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Prodotti ${category.title}`,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 12).map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: product.title,
        url: `${siteUrl}/products/${product.slug}`,
        image: product.productImages[0]?.url,
        offers: {
          "@type": "Offer",
          priceCurrency: "EUR",
          price: (product.discountedPrice ?? product.price).toFixed(2),
          availability:
            product.quantity === undefined || product.quantity > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        },
      },
    })),
  };

  // BreadcrumbList schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Categorie",
        item: `${siteUrl}/categories`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.title,
        item: `${siteUrl}/categories/${category.slug}`,
      },
    ],
  };

  // Use regular script tags to ensure JSON-LD is in initial HTML for Googlebot
  return (
    <>
      <script
        id="collection-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        id="itemlist-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        id="category-breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
    </>
  );
}
