"use client";
import { Suspense } from "react";
import dynamic from "next/dynamic";
import { ModalProvider, useModalContext } from "../context/QuickViewModalContext";
import { ReduxProvider } from "@/redux/provider";
import CartSidebarModal from "@/components/Common/CartSidebarModal";
import { PreviewSliderProvider, usePreviewSlider } from "../context/PreviewSliderContext";
import CartProvider from "@/components/Providers/CartProvider";
import CartHydration from "@/components/Providers/CartHydration";
import WishlistHydration from "@/components/Providers/WishlistHydration";
import MetaPixelProvider from "@/components/Providers/MetaPixelProvider";
import AttributionTracker from "@/components/Providers/AttributionTracker";
import ExitIntentPopup from "@/components/ExitIntent/ExitIntentPopup";

const QuickViewModal = dynamic(() => import("@/components/Common/QuickViewModal"));
const PreviewSliderModal = dynamic(() => import("@/components/Common/PreviewSlider"));

function ProductOverlays() {
  const { isModalOpen } = useModalContext();
  const { isModalPreviewOpen } = usePreviewSlider();
  return (
    <>
      {isModalOpen && <QuickViewModal />}
      {isModalPreviewOpen && <PreviewSliderModal />}
    </>
  );
}

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ReduxProvider>
      <Suspense fallback={null}>
        <MetaPixelProvider />
        <AttributionTracker />
      </Suspense>
      <CartHydration />
      <WishlistHydration />
      <CartProvider>
        <ModalProvider>
          <PreviewSliderProvider>
            {children}
            <ProductOverlays />
            <CartSidebarModal />
            <ExitIntentPopup />
          </PreviewSliderProvider>
        </ModalProvider>
      </CartProvider>
    </ReduxProvider>
  );
};

export default Providers;
