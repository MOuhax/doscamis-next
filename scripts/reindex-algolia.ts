import "dotenv/config";
import { rebuildAlgoliaProductIndex } from "../src/lib/algolia";

async function main() {
  const locale = process.argv.includes("--en") ? "en" : "it";
  const count = await rebuildAlgoliaProductIndex(locale);
  console.log(`Indexed ${count} active products in the ${locale} Algolia index.`);
}

main().catch((error) => {
  console.error("Algolia indexing failed:", error);
  process.exitCode = 1;
});

