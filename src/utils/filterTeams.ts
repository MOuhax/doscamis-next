import { catalogueSource } from "../i18n/catalogueSource";
import { getClub, getClubLogo } from "./clubs";

// National sides share the shop filter with clubs, but don't create club pages.
// Each row is the flag code, the Italian label, and aliases used by our imports.
const NATIONAL_TEAMS: [string, string, ...string[]][] = [
  ["al", "Albania"],
  ["dz", "Algeria", "Algérie"],
  ["sa", "Arabia Saudita", "Saudi Arabia"],
  ["ar", "Argentina", "Argentine"],
  ["au", "Australia"],
  ["at", "Austria"],
  ["be", "Belgio", "Belgium"],
  ["ba", "Bosnia"],
  ["br", "Brasile", "Brasil", "Brazil"],
  ["ca", "Canada"],
  ["cv", "Capo Verde", "Cape Verde", "Cabo Verde"],
  ["cl", "Cile", "Chile"],
  ["co", "Colombia"],
  ["kr", "Corea del Sud", "South Korea"],
  ["ci", "Costa d'Avorio", "Ivory Coast", "Côte d'Ivoire"],
  ["hr", "Croazia", "Croatia"],
  ["cw", "Curaçao"],
  ["ec", "Ecuador"],
  ["eg", "Egitto", "Egypt"],
  ["fr", "Francia", "France"],
  ["gb-wls", "Galles", "Wales"],
  ["de", "Germania", "Germany", "Allemagne"],
  ["gh", "Ghana"],
  ["jm", "Giamaica", "Jamaica"],
  ["jp", "Giappone", "Japan"],
  ["ht", "Haiti"],
  ["gb-eng", "Inghilterra", "England"],
  ["gb-nir", "Irlanda del Nord", "Northern Ireland"],
  ["ie", "Irlanda", "Ireland"],
  ["is", "Islanda", "Iceland"],
  ["it", "Italia", "Italy", "Italie", "Itali"],
  ["ma", "Marocco", "Morocco"],
  ["mx", "Messico", "Mexico", "Mexique"],
  ["ng", "Nigeria"],
  ["no", "Norvegia", "Norway"],
  ["nl", "Olanda", "Paesi Bassi", "Netherlands", "Holland"],
  ["ps", "Palestina", "Palestine"],
  ["pa", "Panama"],
  ["pe", "Perù"],
  ["pl", "Polonia", "Poland"],
  ["pt", "Portogallo", "Portugal"],
  ["cz", "Repubblica Ceca", "Czech Republic", "Czechia"],
  ["cd", "Rep. Dem. Congo", "DR Congo", "Congo"],
  ["gb-sct", "Scozia", "Scotland"],
  ["sn", "Senegal"],
  ["es", "Spagna", "Spain", "Espagne", "España", "Selección española", "La Roja"],
  ["us", "Stati Uniti", "USA", "United States"],
  ["za", "Sud Africa", "South Africa", "Sudafrica"],
  ["se", "Svezia", "Sweden"],
  ["ch", "Svizzera", "Switzerland"],
  ["tn", "Tunisia"],
  ["tr", "Turchia", "Turkey", "Türkiye"],
  ["ua", "Ucraina", "Ukraine"],
  ["uy", "Uruguay"],
  ["ve", "Venezuela"],
];

const normalize = (text: string) =>
  text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const flags = new Map(NATIONAL_TEAMS.map(([code, name]) => [name, "/images/flags/" + code + ".webp"]));
const names = new Map(NATIONAL_TEAMS.flatMap(([, name, ...aliases]) =>
  [name, ...aliases].map(alias => [normalize(alias), name] as const)
));
// Match the longer "Irlanda del Nord" before "Irlanda".
const countries = new RegExp("\\b(" + [...names.keys()].sort((a, b) => b.length - a.length).join("|") + ")\\b");

export function getFilterTeam(title: string, slug?: string) {
  title = catalogueSource(title);
  const club = getClub(title);
  if (club) return club;
  // Confirmed from these listings' photos. Don't assign all "Training" shirts to Arsenal.
  if (slug === "training" && title === "Training") return "Arsenal";
  if (slug === "combodia-2026-home") return "Colombia";
  const match = countries.exec(normalize(title));
  return match ? names.get(match[0]) ?? null : null;
}

export function getTeamIcon(name: string) {
  return flags.get(name) ?? getClubLogo(name);
}

export const isNationalTeam = (name: string) => flags.has(name);
