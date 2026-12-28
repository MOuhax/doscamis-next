import "dotenv/config";
import { applyAlgoliaSettings, rebuildAlgoliaProductIndex } from "../src/lib/algolia";

async function main() {
  const locale = process.argv.includes("--en") ? "en" : "it";
  if (process.argv.includes("--settings-only")) {
    await applyAlgoliaSettings(locale);
    console.log(`Applied search settings and synonyms to the ${locale} Algolia index.`);
    return;
  }
  const count = await rebuildAlgoliaProductIndex(locale);
  console.log(`Indexed ${count} active products in the ${locale} Algolia index.`);
}

main().catch((error) => {
  console.error("Algolia indexing failed:", error);
  process.exitCode = 1;
});

