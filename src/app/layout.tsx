import "./css/style.css";
import { Metadata } from "next";
import { getSeoSettings, getSiteName } from "@/get-api-data/seo-setting";
import { DM_Sans } from 'next/font/google'
import ConsentAnalytics from "@/components/Providers/ConsentAnalytics";
import CookieConsent from "@/components/Common/CookieConsent";
import PostHogAnalytics from "@/components/Providers/PostHogAnalytics";

const dm_sans = DM_Sans({
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  variable: "--font-body",
  subsets: ['latin'],
})

export async function generateMetadata(): Promise<Metadata> {
  const seoSettings = await getSeoSettings();
  const site_name = await getSiteName();
  return {
    title: `${seoSettings?.siteTitle || "Home"} | ${site_name}`,
    description: seoSettings?.metadescription || "2TSKits - Maglie da calcio di qualità a prezzi accessibili. Spedizione gratuita in Italia.",
    keywords: seoSettings?.metaKeywords || "kit calcio, maglie calcio, abbigliamento calcio",
    openGraph: {
      images: seoSettings?.metaImage ? [seoSettings.metaImage] : [],
    },
    icons: {
      icon: "/2tskits logo.avif",
      shortcut: "/2tskits logo.avif",
      apple: "/2tskits logo.avif",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const seoSettings = await getSeoSettings();
  const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-QNV4N075JR";
  return (
    <html lang="it">
      <body suppressHydrationWarning={true} className={dm_sans.variable}>
        {children}
        <CookieConsent />
        <ConsentAnalytics gaId={gaId} gtmId={seoSettings?.gtmId ?? undefined} />
        <PostHogAnalytics />
      </body>
    </html>
  );
}
