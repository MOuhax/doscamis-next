// Clubs recognised in product titles, for the crest shortcuts on the shop and collection pages.
// Patterns run on the lower-cased title, first match wins: "Inter Milan" must not count as Milan,
// and "Inter Miami" must not count as Inter.
const CLUBS: { name: string; slug: string; pattern: RegExp; logo?: string }[] = [
  { name: "Milan", slug: "milan", pattern: /\bmilan\b(?<!\binter milan)/, logo: "/images/clubs/milan.webp" },
  { name: "Inter Miami", slug: "inter-miami", pattern: /\binter miami\b/, logo: "/images/clubs/inter-miami.webp" },
  { name: "Inter", slug: "inter", pattern: /\binter\b/, logo: "/images/clubs/inter.avif" },
  { name: "Juventus", slug: "juventus", pattern: /\bjuve(ntus)?\b/, logo: "/images/clubs/juventus.webp" },
  { name: "Napoli", slug: "napoli", pattern: /\bnapoli\b/, logo: "/images/clubs/napoli.webp" },
  { name: "Roma", slug: "roma", pattern: /\broma\b/, logo: "/images/clubs/roma.avif" },
  { name: "Lazio", slug: "lazio", pattern: /\blazio\b/, logo: "/images/clubs/lazio.avif" },
  { name: "Atalanta", slug: "atalanta", pattern: /\bata?lanta\b/, logo: "/images/clubs/atalanta.avif" },
  { name: "Fiorentina", slug: "fiorentina", pattern: /\bfiorentina\b/, logo: "/images/clubs/fiorentina.avif" },
  { name: "Bologna", slug: "bologna", pattern: /\bbologna\b/, logo: "/images/clubs/bologna.webp" },
  { name: "Como", slug: "como", pattern: /\bcomo\b/, logo: "/images/clubs/como.webp" },
  { name: "Torino", slug: "torino", pattern: /\btorino\b/, logo: "/images/clubs/torino.avif" },
  { name: "Genoa", slug: "genoa", pattern: /\bgenoa\b/, logo: "/images/clubs/genoa.avif" },
  { name: "Parma", slug: "parma", pattern: /\bparma\b/, logo: "/images/clubs/parma.avif" },
  { name: "Udinese", slug: "udinese", pattern: /\budinese\b/, logo: "/images/clubs/udinese.webp" },
  { name: "Lecce", slug: "lecce", pattern: /\blecce\b/, logo: "/images/clubs/lecce.webp" },
  { name: "Cagliari", slug: "cagliari", pattern: /\bcagliari\b/, logo: "/images/clubs/cagliari.avif" },
  { name: "Sassuolo", slug: "sassuolo", pattern: /\bsassuolo\b/ },
  { name: "Verona", slug: "verona", pattern: /\bverona\b/, logo: "/images/clubs/verona.webp" },
  { name: "Venezia", slug: "venezia", pattern: /\bvenezia\b/, logo: "/images/clubs/venezia.avif" },
  { name: "Cremonese", slug: "cremonese", pattern: /\bcremonese\b/, logo: "/images/clubs/cremonese.webp" },
  { name: "Pisa", slug: "pisa", pattern: /\bpisa\b/, logo: "/images/clubs/pisa.webp" },
  { name: "Sampdoria", slug: "sampdoria", pattern: /\bsampdoria\b/, logo: "/images/clubs/sampdoria.webp" },
  { name: "Palermo", slug: "palermo", pattern: /\bpalermo\b/, logo: "/images/clubs/palermo.avif" },
  { name: "Bari", slug: "bari", pattern: /\bbari\b/, logo: "/images/clubs/bari.webp" },
  { name: "Brescia", slug: "brescia", pattern: /\bbrescia\b/, logo: "/images/clubs/brescia.webp" },
  { name: "Real Madrid", slug: "real-madrid", pattern: /\breal madrid\b/, logo: "/images/clubs/real-madrid.webp" },
  { name: "Barcelona", slug: "barcellona", pattern: /\bbar[cç]ell?ona\b|\bbar[cç]a\b/, logo: "/images/clubs/barcelona.webp" },
  { name: "Atlético", slug: "atletico-madrid", pattern: /\batl[eé]tico\b/, logo: "/images/clubs/atletico.webp" },
  { name: "PSG", slug: "psg", pattern: /\bpsg\b|\bparis saint|\bparis sg\b/, logo: "/images/clubs/psg.webp" },
  { name: "Arsenal", slug: "arsenal", pattern: /\barsenal\b/, logo: "/images/clubs/arsenal.webp" },
  { name: "Man United", slug: "manchester-united", pattern: /\bmanchester united\b|\bman (utd|united)\b/, logo: "/images/clubs/man-united.webp" },
  { name: "Man City", slug: "manchester-city", pattern: /\bmanchester city\b|\bman city\b/, logo: "/images/clubs/man-city.webp" },
  { name: "Chelsea", slug: "chelsea", pattern: /\bchelsea\b/, logo: "/images/clubs/chelsea.webp" },
  { name: "Tottenham", slug: "tottenham", pattern: /\btottenham\b|\bspurs\b/, logo: "/images/clubs/tottenham.webp" },
  { name: "Liverpool", slug: "liverpool", pattern: /\bliverpool\b/, logo: "/images/clubs/liverpool.webp" },
  { name: "Bayern", slug: "bayern-monaco", pattern: /\bbayern\b/, logo: "/images/clubs/bayern.webp" },
  { name: "Dortmund", slug: "borussia-dortmund", pattern: /\bdortmund\b|\bbvb\b/, logo: "/images/clubs/dortmund.webp" },
  { name: "Al Nassr", slug: "al-nassr", pattern: /\bal[- ]nassr\b/, logo: "/images/clubs/al-nassr.webp" },
  { name: "Ajax", slug: "ajax", pattern: /\bajax\b/, logo: "/images/clubs/ajax.webp" },
];

// URL slug for /squadre/<slug>, in Italian where Italians search that way ("barcellona")
export const getClubSlug = (name: string) => CLUBS.find((club) => club.name === name)?.slug;

export const getClubBySlug = (slug: string) => CLUBS.find((club) => club.slug === slug)?.name ?? null;

// Crest in /public/images/clubs, when we have one
export const getClubLogo = (name: string) => CLUBS.find((club) => club.name === name)?.logo;

export const getClub = (title: string) => {
  const text = title.toLowerCase();
  return CLUBS.find((club) => club.pattern.test(text))?.name ?? null;
};
