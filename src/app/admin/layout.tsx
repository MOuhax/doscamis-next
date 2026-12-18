import Document from "../Document";
export { generateMetadata } from "../Document";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Document locale="it">{children}</Document>;
}
