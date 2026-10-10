// Clubs recognised in product titles, for the crest shortcuts on the shop and collection pages.
// Patterns run on the lower-cased title, first match wins: "Inter Milan" must not count as Milan,
// and "Inter Miami" must not count as Inter.
const CLUBS: { name: string; pattern: RegExp; logo?: string }[] = [
  { name: "Milan", pattern: /\bmilan\b(?<!\binter milan)/, logo: "/images/clubs/milan.webp" },
  { name: "Inter Miami", pattern: /\binter miami\b/, logo: "/images/clubs/inter-miami.webp" },
  { name: "Inter", pattern: /\binter\b/, logo: "/images/clubs/inter.avif" },
  { name: "Juventus", pattern: /\bjuve(ntus)?\b/, logo: "/images/clubs/juventus.webp" },
  { name: "Napoli", pattern: /\bnapoli\b/, logo: "/images/clubs/napoli.webp" },
  { name: "Roma", pattern: /\broma\b/, logo: "/images/clubs/roma.avif" },
  { name: "Lazio", pattern: /\blazio\b/, logo: "/images/clubs/lazio.avif" },
  { name: "Atalanta", pattern: /\bata?lanta\b/, logo: "/images/clubs/atalanta.avif" },
  { name: "Fiorentina", pattern: /\bfiorentina\b/, logo: "/images/clubs/fiorentina.avif" },
  { name: "Bologna", pattern: /\bbologna\b/, logo: "/images/clubs/bologna.webp" },
  { name: "Como", pattern: /\bcomo\b/, logo: "/images/clubs/como.webp" },
  { name: "Torino", pattern: /\btorino\b/, logo: "/images/clubs/torino.avif" },
  { name: "Genoa", pattern: /\bgenoa\b/, logo: "/images/clubs/genoa.avif" },
  { name: "Parma", pattern: /\bparma\b/, logo: "/images/clubs/parma.avif" },
  { name: "Udinese", pattern: /\budinese\b/, logo: "/images/clubs/udinese.webp" },
  { name: "Lecce", pattern: /\blecce\b/, logo: "/images/clubs/lecce.webp" },
  { name: "Cagliari", pattern: /\bcagliari\b/, logo: "/images/clubs/cagliari.avif" },
  { name: "Sassuolo", pattern: /\bsassuolo\b/ },
  { name: "Verona", pattern: /\bverona\b/, logo: "/images/clubs/verona.webp" },
  { name: "Venezia", pattern: /\bvenezia\b/, logo: "/images/clubs/venezia.avif" },
  { name: "Cremonese", pattern: /\bcremonese\b/, logo: "/images/clubs/cremonese.webp" },
  { name: "Pisa", pattern: /\bpisa\b/, logo: "/images/clubs/pisa.webp" },
  { name: "Sampdoria", pattern: /\bsampdoria\b/, logo: "/images/clubs/sampdoria.webp" },
  { name: "Palermo", pattern: /\bpalermo\b/, logo: "/images/clubs/palermo.avif" },
  { name: "Bari", pattern: /\bbari\b/, logo: "/images/clubs/bari.webp" },
  { name: "Brescia", pattern: /\bbrescia\b/, logo: "/images/clubs/brescia.webp" },
  { name: "Real Madrid", pattern: /\breal madrid\b/, logo: "/images/clubs/real-madrid.webp" },
  { name: "Barcelona", pattern: /\bbar[cç]ell?ona\b|\bbar[cç]a\b/, logo: "/images/clubs/barcelona.webp" },
  { name: "Atlético", pattern: /\batl[eé]tico\b/, logo: "/images/clubs/atletico.webp" },
  { name: "PSG", pattern: /\bpsg\b|\bparis saint|\bparis sg\b/, logo: "/images/clubs/psg.webp" },
  { name: "Arsenal", pattern: /\barsenal\b/, logo: "/images/clubs/arsenal.webp" },
  { name: "Man United", pattern: /\bmanchester united\b|\bman (utd|united)\b/, logo: "/images/clubs/man-united.webp" },
  { name: "Man City", pattern: /\bmanchester city\b|\bman city\b/, logo: "/images/clubs/man-city.webp" },
  { name: "Chelsea", pattern: /\bchelsea\b/, logo: "/images/clubs/chelsea.webp" },
  { name: "Tottenham", pattern: /\btottenham\b|\bspurs\b/, logo: "/images/clubs/tottenham.webp" },
  { name: "Liverpool", pattern: /\bliverpool\b/, logo: "/images/clubs/liverpool.webp" },
  { name: "Bayern", pattern: /\bbayern\b/, logo: "/images/clubs/bayern.webp" },
  { name: "Dortmund", pattern: /\bdortmund\b|\bbvb\b/, logo: "/images/clubs/dortmund.webp" },
  { name: "Al Nassr", pattern: /\bal[- ]nassr\b/, logo: "/images/clubs/al-nassr.webp" },
  { name: "Ajax", pattern: /\bajax\b/, logo: "/images/clubs/ajax.webp" },
];

// Crest in /public/images/clubs, when we have one
export const getClubLogo = (name: string) => CLUBS.find((club) => club.name === name)?.logo;

export const getClub = (title: string) => {
  const text = title.toLowerCase();
  return CLUBS.find((club) => club.pattern.test(text))?.name ?? null;
};
