import "dotenv/config";
import { rebuildAlgoliaProductIndex } from "../src/lib/algolia";

async function main() {
  const count = await rebuildAlgoliaProductIndex();
  console.log(`Indexed ${count} active products in Algolia.`);
}

main().catch((error) => {
  console.error("Algolia indexing failed:", error);
  process.exitCode = 1;
});

