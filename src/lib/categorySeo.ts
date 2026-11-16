/**
 * SEO copy for category pages, keyed by category slug.
 * Used when the category's own description in the database is missing or
 * too short (most imported categories only have their title as description).
 */

type CategorySeo = {
  title: string;
  description: string;
  intro: string;
};

// Collections with fewer active products are thin pages: noindex and left out of the sitemap
export const MIN_INDEXABLE_PRODUCTS = 3;

export const CATEGORY_SEO: Record<string, CategorySeo> = {
  "serie-a": {
    title: "Maglie Serie A 2026/27",
    description:
      "Maglie Serie A 2026/27 di Inter, Milan, Juventus, Napoli, Roma, Lazio e tutte le squadre. Home, away e third a prezzi onesti, spedizione gratuita in Italia.",
    intro:
      "Tutte le maglie da calcio della Serie A 2026/27: Inter, Milan, Juventus, Napoli, Roma, Lazio, Atalanta, Fiorentina, Como e molte altre. Trovi le divise home, away e third della nuova stagione insieme alle maglie delle stagioni passate, in taglie da S a XXL. Puoi aggiungere nome, numero e patch, e la spedizione in Italia è sempre gratuita.",
  },
  "premier-league": {
    title: "Maglie Premier League 2026/27",
    description:
      "Maglie Premier League 2026/27: Arsenal, Chelsea, Liverpool, Manchester City, Manchester United e altre. Home, away e third con spedizione gratuita in Italia.",
    intro:
      "Le maglie della Premier League per la stagione 2026/27: Arsenal, Chelsea, Liverpool, Manchester City, Manchester United, Tottenham e le altre squadre inglesi. Divise home, away e third, kit da allenamento e maglie delle stagioni precedenti, tutte con spedizione gratuita in Italia.",
  },
  "la-liga": {
    title: "Maglie La Liga 2026/27",
    description:
      "Maglie La Liga 2026/27 di Real Madrid, Barcellona, Atlético Madrid e altre squadre spagnole. Home, away, third e special edition con spedizione gratuita.",
    intro:
      "Le maglie da calcio della Liga spagnola 2026/27: Real Madrid, Barcellona, Atlético Madrid, Athletic Bilbao e le altre squadre. Divise home, away e third, special edition e collaborazioni esclusive, in taglie da S a XXL e con spedizione gratuita in Italia.",
  },
  bundesliga: {
    title: "Maglie Bundesliga 2026/27",
    description:
      "Maglie Bundesliga 2026/27: Bayern Monaco, Borussia Dortmund, Bayer Leverkusen e altre. Home, away e third con spedizione gratuita in Italia.",
    intro:
      "Le maglie della Bundesliga 2026/27: Bayern Monaco, Borussia Dortmund, Bayer Leverkusen e le altre squadre tedesche. Divise home, away e third della nuova stagione e special edition, con spedizione gratuita in Italia.",
  },
  "ligue-1": {
    title: "Maglie Ligue 1 2026/27",
    description:
      "Maglie Ligue 1 2026/27: PSG, Marsiglia, Lione, Monaco e altre squadre francesi. Home, away e third con spedizione gratuita in Italia.",
    intro:
      "Le maglie della Ligue 1 2026/27: PSG, Marsiglia, Lione, Monaco e le altre squadre francesi. Divise home, away e third della nuova stagione e kit da allenamento, con spedizione gratuita in Italia.",
  },
  "altri-campionati": {
    title: "Maglie Altri Campionati",
    description:
      "Maglie da calcio di altri campionati: MLS, Brasileirão, Liga Portugal, Eredivisie e altro. Inter Miami, Flamengo, Corinthians e molte altre squadre.",
    intro:
      "Maglie da calcio delle squadre fuori dai cinque grandi campionati europei: MLS, Brasileirão, Liga Portugal, Eredivisie e altri. Qui trovi Inter Miami, Flamengo, Corinthians, Benfica, Porto e molte altre, con spedizione gratuita in Italia.",
  },
  nazionali: {
    title: "Maglie Nazionali di Calcio",
    description:
      "Maglie delle nazionali di calcio: Italia, Argentina, Brasile, Francia, Spagna, Germania e altre. Home, away, portiere e training con spedizione gratuita.",
    intro:
      "Le maglie delle nazionali di calcio: Italia, Argentina, Brasile, Francia, Spagna, Germania, Portogallo, Marocco e molte altre. Divise home e away, maglie da portiere, kit da allenamento e tute, in taglie da S a XXL con spedizione gratuita in Italia.",
  },
  italia: {
    title: "Maglie Nazionale Italiana",
    description:
      "Maglie della Nazionale Italiana: home, away, retro e training. Dalle divise attuali alle maglie storiche come Italia 1990, con spedizione gratuita.",
    intro:
      "Tutte le maglie della Nazionale Italiana: la divisa home azzurra, la away, i kit da allenamento e le maglie retro più amate, come quella di Italia 1990. Taglie da S a XXL, personalizzazione con nome e numero e spedizione gratuita in Italia.",
  },
  "world-cup-2026": {
    title: "Maglie Mondiali 2026",
    description:
      "Maglie dei Mondiali 2026: Argentina, Brasile, Francia, Spagna, USA, Messico e tutte le nazionali. Home e away con spedizione gratuita in Italia.",
    intro:
      "Le maglie delle nazionali per i Mondiali 2026 in USA, Canada e Messico: Argentina, Brasile, Francia, Spagna, Inghilterra, Portogallo, USA e molte altre. Divise home, away e da portiere, con spedizione gratuita in Italia.",
  },
  retro: {
    title: "Maglie Calcio Retro e Vintage",
    description:
      "Maglie da calcio retro e vintage: Milan, Inter, Real Madrid, Italia 1990, Argentina e altre divise storiche. Spedizione gratuita in Italia.",
    intro:
      "Le maglie da calcio retro che hanno fatto la storia: Milan, Inter, Juventus, Real Madrid, Italia 1990, Argentina e molte altre divise vintage degli anni '80, '90 e 2000. Ideali da collezionare o da indossare tutti i giorni, con spedizione gratuita in Italia.",
  },
  "special-edition": {
    title: "Maglie Special Edition",
    description:
      "Maglie da calcio special edition: edizioni limitate, collaborazioni e design esclusivi di Inter, Milan, Barcellona, Brasile e altre squadre.",
    intro:
      "Le maglie special edition: edizioni limitate, collaborazioni con brand e artisti e design che non vedrai in campo. Inter, Milan, Barcellona, Brasile, Manchester City e altre squadre, con spedizione gratuita in Italia.",
  },
  "set-training-kit": {
    title: "Kit Allenamento Calcio",
    description:
      "Kit allenamento da calcio: set maglia e pantaloncini di Inter, Milan, Napoli, Barcellona, Arsenal e nazionali. Spedizione gratuita in Italia.",
    intro:
      "I kit da allenamento delle squadre di calcio: set completi di maglia e pantaloncini di Inter, Milan, Napoli, Barcellona, Arsenal, PSG e delle nazionali. Gli stessi modelli che i giocatori usano in allenamento, con spedizione gratuita in Italia.",
  },
  tute: {
    title: "Tute da Calcio",
    description:
      "Tute da calcio di Inter, Barcellona, Napoli, Argentina, Brasile e altre squadre. Giacca e pantalone in tanti colori, con spedizione gratuita in Italia.",
    intro:
      "Le tute da calcio delle squadre e delle nazionali: Inter, Barcellona, Napoli, Real Madrid, Argentina, Brasile, Italia e altre. Giacca e pantalone abbinati, perfette per l'allenamento o per il tempo libero, con spedizione gratuita in Italia.",
  },
  "completini-bambino": {
    title: "Completini Calcio Bambino",
    description:
      "Completini da calcio per bambini: maglia e pantaloncini di Inter, Milan, Juventus, Roma, Barcellona e altre squadre. Spedizione gratuita in Italia.",
    intro:
      "I completini da calcio per bambini: maglia e pantaloncini delle squadre preferite, tra cui Inter, Milan, Juventus, Roma, Napoli, Barcellona e Real Madrid. Taglie per diverse età, con nome e numero personalizzabili e spedizione gratuita in Italia.",
  },
  kids: {
    title: "Maglie Calcio Bambino",
    description:
      "Maglie e kit da calcio per bambini delle migliori squadre di Serie A, Premier League, La Liga e nazionali. Spedizione gratuita in Italia.",
    intro:
      "Maglie e kit da calcio per bambini delle squadre di Serie A, Premier League, La Liga e delle nazionali. Taglie per diverse età, personalizzazione con nome e numero e spedizione gratuita in Italia.",
  },
  "completi-corti": {
    title: "Completi Calcio Corti",
    description:
      "Completi da calcio corti: maglia e pantaloncini delle migliori squadre e nazionali. Ideali per l'estate e il calcetto, con spedizione gratuita.",
    intro:
      "I completi da calcio corti, con maglia e pantaloncini abbinati, delle squadre di club e delle nazionali. Perfetti per l'estate, il calcetto o l'allenamento, con spedizione gratuita in Italia.",
  },
  "completi-lunghi": {
    title: "Completi Calcio Lunghi",
    description:
      "Completi da calcio lunghi: tute e set da allenamento delle migliori squadre e nazionali per la stagione fredda. Spedizione gratuita in Italia.",
    intro:
      "I completi da calcio lunghi, con set da allenamento e pantalone lungo, delle squadre di club e delle nazionali. Pensati per allenarsi nei mesi freddi, con spedizione gratuita in Italia.",
  },
  "player-version": {
    title: "Maglie Player Version",
    description:
      "Maglie da calcio player version: vestibilità aderente e tessuto tecnico come quelle dei giocatori in campo. Serie A, Premier League, La Liga e nazionali.",
    intro:
      "Le maglie da calcio in versione player: vestibilità slim, tessuto tecnico traspirante e dettagli come quelli delle divise indossate dai giocatori in partita. Squadre di Serie A, Premier League, La Liga e nazionali, con spedizione gratuita in Italia.",
  },
  "best-seller": {
    title: "Maglie Calcio Più Vendute",
    description:
      "Le maglie da calcio più vendute su 2TSKits: i modelli preferiti dai nostri clienti tra Serie A, Premier League, La Liga, nazionali e retro.",
    intro:
      "Le maglie da calcio più vendute su 2TSKits: i modelli che i nostri clienti scelgono di più tra Serie A, Premier League, La Liga, nazionali, retro e special edition. Spedizione sempre gratuita in Italia.",
  },
};

const MIN_DESCRIPTION_LENGTH = 80;

export function getCategorySeo(slug: string, title: string, dbDescription?: string | null) {
  const copy = CATEGORY_SEO[slug];
  const ownDescription =
    dbDescription && dbDescription.length >= MIN_DESCRIPTION_LENGTH ? dbDescription : null;

  return {
    title: copy?.title ?? title,
    description:
      ownDescription ??
      copy?.description ??
      `Scopri tutti i prodotti della collezione ${title} su 2TSKits. Qualità alta, prezzi onesti e spedizione gratuita in Italia.`,
    intro: ownDescription ?? copy?.intro ?? null,
  };
}
