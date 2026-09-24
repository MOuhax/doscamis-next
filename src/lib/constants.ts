/**
 * Site-wide constants
 * Centralized to ensure consistent URL formatting across the codebase
 */

// Normalize URL: remove trailing slash to prevent double-slash in URLs
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://2tskitsofficial.com"
).replace(/\/$/, "");

export const SITE_NAME = "2TSKits";
