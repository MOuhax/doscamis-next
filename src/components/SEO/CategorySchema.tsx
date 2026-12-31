import type { Locale } from "@/i18n/routes";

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
  locale?: Locale;
  // Listing section the page lives under; team pages use /squadre
  section?: { name: string; path: string };
};

export default function CategorySchema({
  category,
  products,
  siteUrl,
  locale = "es",
  section = { name: locale === "en" ? "Categories" : "Categorías", path: "/categories" },
}: CategorySchemaProps) {
  const pageUrl = `${siteUrl}${section.path}/${category.slug}`;

  // CollectionPage schema
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.title,
    description:
      category.description ||
      (locale === "en" ? `Shop the ${category.title} collection at DosCamis.` : `Explora la colección «${category.title}» de DosCamis.`),
    url: pageUrl,
    isPartOf: {
      "@id": `${siteUrl}/#website`,
    },
    about: {
      "@type": "Thing",
      name: category.title,
    },
    numberOfItems: products.length,
  };

  // ItemList schema for product listing. Summary-page pattern: URLs only, the
  // full Product markup lives on each product page. Embedding partial Products
  // here triggers Merchant listing warnings for every item.
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: locale === "en" ? category.title : `Productos de la colección «${category.title}»`,
    numberOfItems: products.length,
    itemListElement: products.slice(0, 12).map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/products/${product.slug}`,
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
        name: locale === "en" ? "Home" : "Inicio",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: section.name,
        item: `${siteUrl}${section.path}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.title,
        item: pageUrl,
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
