import { readdirSync } from "node:fs";

// OpenNext copies dotenv files into the worker. Never package the local
// store credentials or connect an automated preview build to production.
if (
  readdirSync(".").some(name => /^\.env(?:\.|$)/.test(name) && name !== ".env.example") ||
  process.env.DATABASE_URL
) {
  throw new Error("Run the Cloudflare build in a clean checkout without .env files or DATABASE_URL.");
}
