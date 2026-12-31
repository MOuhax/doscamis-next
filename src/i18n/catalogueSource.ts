import supplierTitles from "./messages/catalogue.source.json";

// The database holds Spanish display text. Retain the original naming conventions
// for English translations and the existing team, patch and matching rules.
const originals = new Map(Object.entries(supplierTitles));

export function catalogueSource(title: string) {
  return originals.get(title) ?? title;
}

export function isSpanishTitle(title: string) {
  return originals.has(title);
}
