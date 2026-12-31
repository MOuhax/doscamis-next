import EuropeCampaign, { campaignMetadata } from "./EuropeCampaign";

export const revalidate = 60;
export const metadata = campaignMetadata("en");

export default function Page() {
  return <EuropeCampaign locale="en" />;
}
