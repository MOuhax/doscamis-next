import { languages } from "@/i18n/routes";
import { messages } from "@/i18n/messages";
import { Metadata } from "next";
import TeamLinks from "@/components/Category/TeamLinks";
import { SITE_URL } from "@/lib/constants";
import { getTeams } from "@/lib/teams";

// ISR: Revalidate every 5 minutes, like the category pages
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Camisetas de fútbol por equipo | DosCamis",
  description:
    "Busca camisetas de fútbol por equipo. Encuentra las del Real Madrid, el Barcelona, el Atlético de Madrid y muchos más. Envío y personalización gratis.",
  alternates: {
    canonical: `${SITE_URL}/squadre`,
    languages: languages(`${SITE_URL}/squadre`),
  },
  openGraph: {
    title: "Camisetas de fútbol por equipo | DosCamis",
    description: "Encuentra la camiseta de tu equipo favorito en DosCamis. Envío y personalización gratis.",
    url: `${SITE_URL}/squadre`,
    siteName: "DosCamis",
    type: "website",
    locale: "es_ES",
  },
};

export default async function TeamsPage({ params }: { params: Promise<{ locale?: string }> }) {
  const locale = (await params).locale === "en" ? "en" : "es";
  const copy = messages[locale];
  const teams = (await getTeams()).map((team) => ({ ...team, count: team.productIds.length }));

  return (
    <main className="py-6 lg:py-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 xl:px-0">
        <header className="max-w-3xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {copy.footballShirtsByTeam}
          </h1>
          <p className="mt-4 text-base leading-7 text-slate sm:text-lg">
            {copy.chooseATeamToBrowseThisSeasonSHomeAwayAn}
          </p>
        </header>

        <TeamLinks locale={locale} title={copy.allTeamsAlt} teams={teams} />
      </div>
    </main>
  );
}
