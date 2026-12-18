import Storefront from "../Storefront";
export { generateMetadata } from "../Document";

export default function ItalianLayout({ children }: { children: React.ReactNode }) {
  return <Storefront locale="it">{children}</Storefront>;
}
