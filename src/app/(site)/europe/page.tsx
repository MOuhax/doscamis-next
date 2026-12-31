import EuropeCampaign, { campaignMetadata } from "@/app/[locale]/europe/EuropeCampaign";

export const revalidate = 60;
export const metadata = campaignMetadata("es");

export default function Page() {
  return <EuropeCampaign locale="es" />;
}
