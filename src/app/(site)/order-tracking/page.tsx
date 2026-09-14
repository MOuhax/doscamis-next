import type { Metadata } from "next";
import OrderTrackingPage from "@/components/OrderTracking/OrderTrackingPage";

export const metadata: Metadata = { title: "Track Order", description: "Check the status of your 2TSKits order." };

export default function Page() {
  return <OrderTrackingPage />;
}

