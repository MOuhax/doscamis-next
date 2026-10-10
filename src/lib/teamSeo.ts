/**
 * SEO copy for team pages (/squadre/<slug>), keyed by club name from utils/clubs.
 * Italians search by team ("maglia inter", "maglia juve"), so each title leads
 * with "Maglia <team>". Clubs without their own entry get the generic copy below.
 */

type TeamSeo = {
  title: string;
  description: string;
  intro: string;
};

const TEAM_SEO: Record<string, TeamSeo> = {
  Inter: {
    title: "Maglia Inter 2026/27",
    description:
      "Maglia Inter 2026/27 home, away e third, maglie retro nerazzurre, kit allenamento e tute. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Tutte le maglie dell'Inter: la divisa nerazzurra home 2026/27, la away e la third, le maglie retro delle stagioni passate, i kit da allenamento e le tute. Taglie da S a XXL, nome e numero personalizzabili e spedizione gratuita in Italia.",
  },
  Juventus: {
    title: "Maglia Juve 2026/27",
    description:
      "Maglia Juventus 2026/27 home, away e third, maglie retro bianconere e kit allenamento. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie della Juventus: la bianconera home 2026/27, la away e la third, insieme alle maglie retro e ai kit da allenamento. Taglie da S a XXL, personalizzazione con nome e numero e spedizione gratuita in Italia.",
  },
  Milan: {
    title: "Maglia Milan 2026/27",
    description:
      "Maglia Milan 2026/27 home, away e third, maglie retro rossonere e special edition. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie del Milan: la rossonera home 2026/27, la away e la third, le maglie retro che hanno fatto la storia del club e le special edition. Taglie da S a XXL, nome e numero personalizzabili e spedizione gratuita in Italia.",
  },
  Napoli: {
    title: "Maglia Napoli 2026/27",
    description:
      "Maglia Napoli 2026/27 home, away e third, maglie retro azzurre e kit allenamento. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie del Napoli: la divisa azzurra home 2026/27, la away, la third e le maglie retro, oltre ai kit da allenamento. Taglie da S a XXL, personalizzazione con nome e numero e spedizione gratuita in Italia.",
  },
  Roma: {
    title: "Maglia Roma 2026/27",
    description:
      "Maglia Roma 2026/27 home, away e third, maglie retro giallorosse e kit allenamento. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie della Roma: la giallorossa home 2026/27, la away e la third, le maglie retro e i kit da allenamento. Taglie da S a XXL, nome e numero personalizzabili e spedizione gratuita in Italia.",
  },
  Lazio: {
    title: "Maglia Lazio 2026/27",
    description:
      "Maglia Lazio 2026/27 home, away e third e maglie delle stagioni passate. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie della Lazio: la biancoceleste home 2026/27, la away, la third e le maglie delle stagioni passate, come la special edition per i 125 anni. Taglie da S a XXL, personalizzazione con nome e numero e spedizione gratuita in Italia.",
  },
  Barcelona: {
    title: "Maglia Barcellona 2026/27",
    description:
      "Maglia Barcellona 2026/27 home, away e third, special edition e maglie retro blaugrana. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie del Barcellona: la blaugrana home 2026/27, la away, la third, le special edition e le collaborazioni, insieme alle maglie retro. Taglie da S a XXL, nome e numero personalizzabili e spedizione gratuita in Italia.",
  },
  "Real Madrid": {
    title: "Maglia Real Madrid 2026/27",
    description:
      "Maglia Real Madrid 2026/27 home, away e third e maglie retro dei blancos. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie del Real Madrid: la bianca home 2026/27, la away, la third e le maglie retro dei blancos. Taglie da S a XXL, personalizzazione con nome e numero e spedizione gratuita in Italia.",
  },
  PSG: {
    title: "Maglia PSG 2026/27",
    description:
      "Maglia PSG 2026/27 home, away e third e special edition del Paris Saint-Germain. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie del Paris Saint-Germain: la home 2026/27, la away, la third e le special edition. Taglie da S a XXL, nome e numero personalizzabili e spedizione gratuita in Italia.",
  },
  Arsenal: {
    title: "Maglia Arsenal 2026/27",
    description:
      "Maglia Arsenal 2026/27 home e third, completini bambino, tute e kit allenamento dei Gunners. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie dell'Arsenal: la home 2026/27, la third, i completini per bambino, le tute e i kit da allenamento dei Gunners. Taglie da S a XXL, personalizzazione con nome e numero e spedizione gratuita in Italia.",
  },
  Bayern: {
    title: "Maglia Bayern Monaco",
    description:
      "Maglia Bayern Monaco home, away e third, completini bambino e maglie da portiere. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie del Bayern Monaco: la home, la away e la third delle ultime stagioni, i completini per bambino e le maglie da portiere del club bavarese. Taglie da S a XXL, nome e numero personalizzabili e spedizione gratuita in Italia.",
  },
  Liverpool: {
    title: "Maglia Liverpool 2026/27",
    description:
      "Maglia Liverpool 2026/27 home e away, maniche lunghe e completini bambino dei Reds. Nome e numero personalizzabili, spedizione gratuita in Italia.",
    intro:
      "Le maglie del Liverpool: la rossa home 2026/27, la away, le maglie a maniche lunghe e i completini per bambino dei Reds. Taglie da S a XXL, personalizzazione con nome e numero e spedizione gratuita in Italia.",
  },
};

// Italian display names where they differ from the short names in utils/clubs
const DISPLAY_NAMES: Record<string, string> = {
  Barcelona: "Barcellona",
  Atlético: "Atlético Madrid",
  "Man United": "Manchester United",
  "Man City": "Manchester City",
  Bayern: "Bayern Monaco",
  Dortmund: "Borussia Dortmund",
};

export const getTeamDisplayName = (club: string) => DISPLAY_NAMES[club] ?? club;

export function getTeamSeo(club: string): TeamSeo {
  const copy = TEAM_SEO[club];
  if (copy) return copy;

  const name = getTeamDisplayName(club);
  return {
    title: `Maglia ${name}`,
    description: `Maglie ${name}: home, away, third e maglie delle stagioni passate. Nome e numero personalizzabili, spedizione gratuita in Italia.`,
    intro: `Tutte le maglie ${name} disponibili su 2TSKits: divise home, away e third della nuova stagione e delle stagioni passate. Taglie da S a XXL, nome e numero personalizzabili e spedizione gratuita in Italia.`,
  };
}
