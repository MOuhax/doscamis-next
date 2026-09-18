"use client";
import { Suspense } from "react";
import { ModalProvider } from "../context/QuickViewModalContext";
import { ReduxProvider } from "@/redux/provider";
import QuickViewModal from "@/components/Common/QuickViewModal";
import CartSidebarModal from "@/components/Common/CartSidebarModal";
import { PreviewSliderProvider } from "../context/PreviewSliderContext";
import PreviewSliderModal from "@/components/Common/PreviewSlider";
import CartProvider from "@/components/Providers/CartProvider";
import CartHydration from "@/components/Providers/CartHydration";
import WishlistHydration from "@/components/Providers/WishlistHydration";
import MetaPixelProvider from "@/components/Providers/MetaPixelProvider";
import AttributionTracker from "@/components/Providers/AttributionTracker";
import ExitIntentPopup from "@/components/ExitIntent/ExitIntentPopup";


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
            <QuickViewModal />
            <CartSidebarModal />
            <PreviewSliderModal />
            <ExitIntentPopup />
          </PreviewSliderProvider>
        </ModalProvider>
      </CartProvider>
    </ReduxProvider>
  );
};

export default Providers;
