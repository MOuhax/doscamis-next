import { messages, type Locale } from "@/i18n/messages";
import { englishTitle, spanishTitle } from "@/i18n/catalogue";
import Image from "next/image";
import { Link } from "@/i18n/client";
import { getClubLogo } from "@/utils/clubs";

type Props = {
  title: string;
  teams: { club: string; name: string; slug: string; count: number }[];
};

// Crawlable links to the team pages. The club rail above product grids only filters
// in the browser, so search engines need these plain links to find /squadre/<slug>.
export default function TeamLinks({ title, teams, locale = "es" }: Props & { locale?: Locale }) {
  const copy = messages[locale];
  if (teams.length === 0) return null;

  return (
    <nav aria-label={title} className="mt-14 border-t border-gray-3 pt-10">
      <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {teams.map((team) => {
          const logo = getClubLogo(team.club);
          const name = locale === "en" ? englishTitle(team.name) : spanishTitle(team.name);
          return (
            <li key={team.slug}>
              <Link
                href={`/squadre/${team.slug}`}
                className="flex items-center gap-3 rounded-xl border border-gray-3 bg-white px-3 py-2.5 transition-colors hover:border-gray-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center">
                  {logo ? (
                    <Image src={logo} alt="" width={32} height={32} className="h-8 w-8 object-contain" />
                  ) : (
                    <span className="text-xs font-bold uppercase tracking-wide text-slate">
                      {name.slice(0, 3)}
                    </span>
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">{locale === "en" ? name + " shirts" : "Camisetas " + name}</span>
                  <span className="block text-xs text-slate">
                    {team.count} {team.count === 1 ? copy.productAlt : copy.productsAlt}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
