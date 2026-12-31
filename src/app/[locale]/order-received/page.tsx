import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Order received | DosCamis",
  description: "Your DosCamis order confirmation.",
  robots: { index: false, follow: false },
};

export { default } from "@/app/(site)/order-received/page";
