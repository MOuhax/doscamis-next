// Read-only review export. Run with the same ts-node options as algolia:reindex.
import "dotenv/config";
import { prisma } from "../src/lib/prismaDB";
import { collectionSeo, englishTitle, productDescription } from "../src/i18n/catalogue";

async function preview() {
  const select = { slug: true, title: true };
  const products = await prisma.product.findMany({ where: { isActive: true }, select });
  const categories = await prisma.category.findMany({ select });
  const rows = [
    ...products.map(({ slug, title }) => ({
      path: "/en/products/" + slug,
      source: title,
      title: englishTitle(title),
      description: productDescription(title),
    })),
    ...categories.map(({ slug, title }) => ({
      path: "/en/categories/" + slug,
      source: title,
      ...collectionSeo(title),
    })),
  ];
  console.log(JSON.stringify(rows, null, 2));
}

preview()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
