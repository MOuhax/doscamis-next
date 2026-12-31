import { spanishOffer, spanishTitle } from "../i18n/catalogue";

// Words that stay upper case when an ALL CAPS title is converted
const ACRONYMS = new Set([
  "ac", "as", "fc", "cf", "sc", "ss", "ssc", "psg", "usa", "uk", "ucl", "figc", "ea7", "ca", "rtw", "d&p",
]);

export function fixCase(title: string) {
  const letters = title.replace(/[^a-zA-Z]/g, "");
  const upper = letters.replace(/[^A-Z]/g, "");
  if (letters.length === 0 || upper.length / letters.length < 0.7) return title;

  return title
    .toLowerCase()
    .split(" ")
    .map((word) =>
      word === "x" || word === "del" || word === "di"
        ? word
        : ACRONYMS.has(word)
          ? word.toUpperCase()
          : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
}

// "26/27", "24-25", "202526" -> "2026/27"; retro "92/93" -> "1992/93"
function fullSeason(title: string) {
  return title
    .replace(/\b(20\d{2})(\d{2})\b/, (match, start, end) =>
      Number(end) === (Number(start.slice(2)) + 1) % 100 ? `${start}/${end}` : match
    )
    .replace(/\b(\d{2})\s*[/-]\s*(\d{2})\b/, (match, start, end) => {
      if (Number(end) !== (Number(start) + 1) % 100) return match;
      const century = Number(start) < 50 ? "20" : "19";
      return `${century}${start}/${end}`;
    });
}

// Some imports contain only a club and a season. Keep the source title
// intact for matching, and infer a missing item type only for page metadata.
const categoryLabels: Record<string, string> = {
  "completi-corti": "Conjunto corto",
  "set-training-kit": "Conjunto de entrenamiento",
  "completini-bambino": "Equipación infantil",
  kids: "Camiseta infantil",
  "completi-lunghi": "Chándal",
  tute: "Chándal",
  giacche: "Chaqueta",
};

export function getProductSeoTitle(title: string, categorySlug?: string | null) {
  const label = fullSeason(spanishTitle(fixCase(title.trim())));
  if (/\b(?:camiseta|equipación|chaqueta|cortavientos|chándal|conjunto|pantalón|medias|botas|zapatillas)\b/i.test(label)) return label;
  return `${categoryLabels[categorySlug ?? ""] ?? "Camiseta"} ${label}`;
}

const priceFormat = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function getProductSeoDescription(title: string, price: number, categorySlug?: string | null, description?: string | null) {
  const text = description?.trim();
  if (text) return text;
  const name = getProductSeoTitle(title, categorySlug);
  return `${name} por ${priceFormat.format(price)} en DosCamis. Consulta las tallas disponibles. ${spanishOffer}`;
}
