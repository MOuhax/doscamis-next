import Storefront from "../Storefront";
import type { Metadata } from "next";
import { icons } from "../Document";

export const metadata: Metadata = {
  title: "DosCamis | Camisetas de fútbol",
  description: "Descubre camisetas de fútbol de clubes y selecciones, equipaciones infantiles y modelos retro en DosCamis.",
  icons,
};

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return <Storefront locale="es">{children}</Storefront>;
}
