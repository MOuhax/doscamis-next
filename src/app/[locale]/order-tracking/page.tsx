import { englishMetadata } from "@/i18n/metadata";
import OrderTrackingPage from "@/components/OrderTracking/OrderTrackingPage";

export const metadata = englishMetadata(
  "/order-tracking",
  "Track your order",
  "Follow your DosCamis delivery using your tracking number.",
);

export default function Page() {
  return <OrderTrackingPage />;
}
