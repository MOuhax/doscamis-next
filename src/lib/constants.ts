/**
 * Site-wide constants
 * Centralized to ensure consistent URL formatting across the codebase
 */

// Normalize URL: remove trailing slash to prevent double-slash in URLs
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://doscamis.com"
).replace(/\/$/, "");

export const SITE_NAME = "DosCamis";
export const SITE_LOGO_URL = `${SITE_URL}/images/doscamis/logo.png`;

const socialUsername = "doscamis";
export const SOCIAL_HANDLE = `@${socialUsername}`;
export const INSTAGRAM_URL = `https://www.instagram.com/${socialUsername}`;
export const TIKTOK_URL = `https://www.tiktok.com/${SOCIAL_HANDLE}`;
export const WHATSAPP_URL = "https://wa.me/447594633540";

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_DOSCAMIS_SUPPORT_EMAIL || "contact@2tskitsofficial.store";
