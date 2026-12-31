import dotenv from "dotenv";

async function main() {
  const flags = process.argv.slice(2);
  if (flags.some(flag => !["--es", "--en", "--settings-only"].includes(flag)) ||
      (flags.includes("--es") && flags.includes("--en"))) {
    throw new Error("Choose --es or --en and optionally --settings-only.");
  }
  const locale = flags.includes("--en") ? "en" : "es";
  dotenv.config({ path: ".env.doscamis.local" });
  dotenv.config({ path: ".env.local" });
  if (!process.env.DOSCAMIS_CATALOG_URL) throw new Error("DosCamis catalog URL missing.");
  // Only this isolated CLI process uses the catalog connection. Load Prisma afterwards.
  process.env.DATABASE_URL = process.env.DOSCAMIS_CATALOG_URL;
  const { applyAlgoliaSettings, rebuildAlgoliaProductIndex } = await import("../src/lib/algolia");
  if (process.argv.includes("--settings-only")) {
    await applyAlgoliaSettings(locale);
    console.log(`Applied search settings and synonyms to the ${locale} Algolia index.`);
    return;
  }
  const count = await rebuildAlgoliaProductIndex(locale);
  console.log(`Indexed ${count} active products in the ${locale} Algolia index.`);
}

main().catch((error) => {
  console.error("Algolia indexing failed", error.name, error.status ?? "");
  process.exitCode = 1;
});

