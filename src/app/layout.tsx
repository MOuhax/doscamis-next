import "./css/style.css";
import { Metadata } from "next";
import { getSeoSettings, getSiteName } from "@/get-api-data/seo-setting";
import { GoogleTagManager, GoogleAnalytics } from '@next/third-parties/google';
import { DM_Sans } from 'next/font/google'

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
    description: seoSettings?.metadescription || "2TSKits - Kit calcio ufficiali e repliche di alta qualità. Spedizione veloce in Italia.",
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
    <html lang="en">
      <body suppressHydrationWarning={true} className={dm_sans.variable}>
        {children}
        {seoSettings?.gtmId && <GoogleTagManager gtmId={seoSettings.gtmId} />}
      </body>
      <GoogleAnalytics gaId={gaId} />
    </html>
  );
}
