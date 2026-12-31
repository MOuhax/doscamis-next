// Read-only. Never print values, URLs, project identifiers, or credentials.
// Use --env-only in CI to check the process environment without local files.
const fs = require("node:fs");
const { parse } = require("dotenv");
const read = path => fs.existsSync(path) ? parse(fs.readFileSync(path)) : {};
const env = process.argv.includes("--env-only") ? process.env :
  { ...read(".env"), ...read(".env.local"), ...read(".env.doscamis.local"), ...process.env };
let blockers = 0;
function check(ok, label) {
  console.log(ok ? "PASS" : "HOLD", label);
  if (!ok) blockers++;
}
const site = "https://doscamis.com";
for (const key of ["NEXT_PUBLIC_SITE_URL", "SITE_URL", "NEXTAUTH_URL"]) {
  check(env[key]?.replace(/\/$/, "") === site, key + " matches the intended HTTPS origin");
}
check(env.SITE_NAME === "DosCamis", "SITE_NAME matches DosCamis");
check(env.DOSCAMIS_CATALOG_URL && env.DATABASE_URL === env.DOSCAMIS_CATALOG_URL,
  "DATABASE_URL matches the separately verified DOSCAMIS_CATALOG_URL (manual review if using a pooler)");
check(env.NEXT_PUBLIC_ALGOLIA_INDEX === "doscamis_products_es" &&
  env.NEXT_PUBLIC_ALGOLIA_INDEX_EN === "doscamis_products_en" &&
  env.NEXT_PUBLIC_ALGOLIA_PROJECT_ID && env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY,
  "Both DosCamis search indexes and public search settings are present");
check(/^[^@\s]+@doscamis\.com$/i.test(env.NEXT_PUBLIC_DOSCAMIS_SUPPORT_EMAIL || ""), "Public DosCamis support email");
check(env.DOSCAMIS_CONTACT_TO && env.DOSCAMIS_CONTACT_FROM &&
  (env.RESEND_API_KEY || (env.EMAIL_SERVER_HOST && env.EMAIL_SERVER_USER && env.EMAIL_SERVER_PASSWORD)),
  "Contact form delivery settings present");
check(env.DOSCAMIS_ENABLE_EXIT_CAPTURE !== "true", "Inherited exit capture disabled");
check(!env.DOSCAMIS_META_CONVERSIONS_API_TOKEN || env.NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID,
  "Meta server events have a dedicated DosCamis pixel when configured");
check(!env.DOSCAMIS_META_TEST_EVENT_CODE && !env.DOSCAMIS_TIKTOK_TEST_EVENT_CODE,
  "Production storefront events have no test codes");
check(!(env.NEXT_PUBLIC_DOSCAMIS_GA_ID && env.NEXT_PUBLIC_DOSCAMIS_GTM_ID),
  "Only one Google integration selected");
for (const [label, key] of Object.entries({
  "GA4": "NEXT_PUBLIC_DOSCAMIS_GA_ID", "GTM": "NEXT_PUBLIC_DOSCAMIS_GTM_ID",
  "Meta browser": "NEXT_PUBLIC_DOSCAMIS_META_PIXEL_ID", "Meta server": "DOSCAMIS_META_CONVERSIONS_API_TOKEN",
  "TikTok browser": "NEXT_PUBLIC_DOSCAMIS_TIKTOK_PIXEL_ID", "TikTok server": "DOSCAMIS_TIKTOK_EVENTS_API_TOKEN",
  "PostHog": "NEXT_PUBLIC_DOSCAMIS_POSTHOG_KEY",
})) console.log("INFO", label, env[key] ? "configured" : "off");
console.log(blockers, "configuration holds. This does not verify accounts, consent at checkout, product rights, payment or purchase delivery.");
process.exitCode = blockers ? 1 : 0;
