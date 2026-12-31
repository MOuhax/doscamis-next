import { getShirtSeason } from "./season";

// Shop facets derived from product titles; titles are consistent where tags are not.

export const KIT_TYPES = [
  { value: "home", label: "Home", pattern: /\bprimera equipación|\bhome\b|\bcasa\b/ },
  { value: "away", label: "Away", pattern: /\bsegunda equipación|\baway\b|\btrasferta\b/ },
  { value: "third", label: "Third", pattern: /\b(?:tercera|cuarta) equipación|\bthird\b|\bterza\b|\bfourth\b|\bquarta\b/ },
  { value: "goalkeeper", label: "Portiere", pattern: /\bportero\b|\bgoalkeeper\b|\bportiere\b|\bgk\b/ },
  { value: "training", label: "Allenamento", pattern: /\b(?:chándal|entrenamiento|calentamiento)\b|\btraining\b|\ballenamento\b|\bpre[- ]?match\b|\btracksuit\b|\btuta\b/ },
] as const;

export const getKitType = (title: string) => {
  const text = title.toLowerCase();
  return KIT_TYPES.find((type) => type.pattern.test(text))?.value ?? null;
};

// Seasons get their own option from 24/25 on; anything older (or undated) is "Precedenti"
const OLDEST_LISTED_SEASON = 2024;

export const getSeasonBucket = (title: string) => {
  const season = getShirtSeason(title);
  return season >= OLDEST_LISTED_SEASON ? String(season) : "older";
};
