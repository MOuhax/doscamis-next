import { getMenuTeams } from "@/get-api-data/menu";
import { connection } from "next/server";
import Document from "./Document";
import type { Locale } from "@/i18n/routes";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/Common/ScrollToTop";
import FloatingWhatsApp from "@/components/Common/FloatingWhatsApp";
import { Toaster } from "react-hot-toast";
import Providers from "./(site)/Providers";
import NextTopLoader from "nextjs-toploader";
import MainHeader from "@/components/Header/MainHeader";
import Breadcrumb from "@/components/Common/Breadcrumb";
import OrganizationSchema from "@/components/SEO/OrganizationSchema";

export default async function Storefront({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  // A Workers build can run without credentials. Read the catalogue at request time.
  if (!process.env.DATABASE_URL) await connection();
  return (
    <Document locale={locale}>
      <OrganizationSchema english={locale === "en"} />
      <Providers>
        <NextTopLoader
          color="#dc2626"
          height={3}
          crawlSpeed={300}
          showSpinner={false}
          shadow="none"
          zIndex={9999}
        />
        <MainHeader teams={await getMenuTeams()} />
        <Breadcrumb />
        <Toaster position="top-center" reverseOrder={false} />
        {children}
      </Providers>

      <ScrollToTop />
      <FloatingWhatsApp />
      <Footer locale={locale} />
    </Document>
  );
}
