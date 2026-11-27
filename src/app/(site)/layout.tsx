import Footer from "../../components/Footer";
import ScrollToTop from "@/components/Common/ScrollToTop";
import FloatingWhatsApp from "@/components/Common/FloatingWhatsApp";
import PreLoader from "@/components/Common/PreLoader";
import { Toaster } from "react-hot-toast";
import Providers from "./Providers";
import NextTopLoader from "nextjs-toploader";
import MainHeader from "@/components/Header/MainHeader";
import { getHeaderSettings } from "@/get-api-data/header-setting";
import Breadcrumb from "@/components/Common/Breadcrumb";
import OrganizationSchema from "@/components/SEO/OrganizationSchema";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerSettingData = await getHeaderSettings();
  return (
    <div>
      <OrganizationSchema />
      <PreLoader />
      <>
        <Providers>
          <NextTopLoader
            color="#dc2626"
            height={3}
            crawlSpeed={300}
            showSpinner={false}
            shadow="none"
            zIndex={9999}
          />
          <MainHeader headerData={headerSettingData} />
          <Breadcrumb />
          <Toaster position="top-center" reverseOrder={false} />
          {children}
        </Providers>

        <ScrollToTop />
        <FloatingWhatsApp />
        <Footer />
      </>
    </div>
  );
}
