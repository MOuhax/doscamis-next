import reviewed from "./messages/catalogue.en.json";

const translations = new Map(Object.entries(reviewed));

// Match whole words, longest phrases first. Keep source values for product
// matching, filters, analytics and cart operations.
const terms: Record<string, string> = {
  "campionati europei": "European leagues",
  stemmi: "Badges",
  "mondiali per club": "Club World Cup",
  "kit calcio bambino": "Kids’ football kit",
  "maglia bambino": "Kids’ shirt",
  "maglia edizione speciale": "Special edition shirt",
  "giacca imbottita": "Padded jacket",
  "maglia autentica gara": "Match shirt",
  "pre-partita": "Pre-match",
  "numero 1 mondiale": "World No. 1",
  "badge campione mondo": "World champions badge",
  "ottobre rosa": "Pink October",
  "anniversario stadio": "Stadium anniversary",
  "cristo redentore": "Christ the Redeemer",
  centenaria: "Centenary",
  "paesi bassi": "Netherlands",
  "irlanda del nord": "Northern Ireland",
  "sud africa": "South Africa",
  "costa d'avorio": "Ivory Coast",
  "repubblica ceca": "Czech Republic",
  "stati uniti": "United States",
  "arabia saudita": "Saudi Arabia",
  "capo verde": "Cape Verde",
  islanda: "Iceland",
  ucraina: "Ukraine",
  egitto: "Egypt",
  giamaica: "Jamaica",
  galles: "Wales",
  irlanda: "Ireland",
  polonia: "Poland",
  cile: "Chile",
  palestina: "Palestine",
  siviglia: "Seville",
  lione: "Lyon",
  lipsia: "Leipzig",
  francoforte: "Frankfurt",
  lisbona: "Lisbon",
  brema: "Bremen",
  tolosa: "Toulouse",
  stella: "Star",
  anni: "Years",
  drago: "Dragon",
  serpente: "Snake",
  onda: "Wave",
  fiamme: "Flames",
  aquila: "Eagle",
  ricamata: "Embroidered",
  crema: "Cream",
  argento: "Silver",
  oro: "Gold",
  menta: "Mint",
  viola: "Purple",
  grigio: "Grey",
  grigia: "Grey",
  azzurra: "Sky blue",
  arancio: "Orange",
  antivento: "Windbreaker",
  floreale: "Floral",
  altra: "Alternate",
  finale: "Final",
  "maglie la liga": "La Liga shirts",
  "completi uomo": "Men’s kits",
  "completi lunghi": "Tracksuits",
  "completi corti": "Short kits",
  "completini bambino": "Kids’ kits",
  "completi bambino": "Kids’ kits",
  "completino bambino": "Kids’ kit",
  "kit bambino": "Kids’ kit",
  "maglia da calcio": "Football shirt",
  "maglie da calcio": "Football shirts",
  "maglia calcio": "Football shirt",
  "maglia casa": "Home shirt",
  "maglia trasferta": "Away shirt",
  "maglia home": "Home shirt",
  "maglia away": "Away shirt",
  "maglia third": "Third shirt",
  "terza maglia": "Third shirt",
  "prima maglia": "Home shirt",
  "seconda maglia": "Away shirt",
  "manica lunga": "Long sleeve",
  "maniche lunghe": "Long sleeve",
  "manica corta": "Short sleeve",
  "edizione speciale": "Special edition",
  "coppa del mondo": "World Cup",
  "altri campionati": "Other leagues",
  "bayern monaco": "Bayern Munich",
  "da allenamento": "Training",
  "da portiere": "Goalkeeper",
  nazionali: "National teams",
  nazionale: "National team",
  mondiali: "World Cup",
  mondiale: "World Cup",
  maglia: "Shirt",
  maglie: "Shirts",
  completino: "Kit",
  completo: "Kit",
  bambino: "Kids’",
  bambini: "Kids’",
  uomo: "Men’s",
  donna: "Women’s",
  portiere: "Goalkeeper",
  allenamento: "Training",
  casa: "Home",
  trasferta: "Away",
  terza: "Third",
  quarta: "Fourth",
  stelle: "Stars",
  tute: "Tracksuits",
  tuta: "Tracksuit",
  giacche: "Jackets",
  giacca: "Jacket",
  pantaloncini: "Shorts",
  calzettoni: "Socks",
  calcio: "Football",
  barcellona: "Barcelona",
  marsiglia: "Marseille",
  italia: "Italy",
  francia: "France",
  spagna: "Spain",
  brasile: "Brazil",
  germania: "Germany",
  inghilterra: "England",
  portogallo: "Portugal",
  olanda: "Netherlands",
  messico: "Mexico",
  croazia: "Croatia",
  marocco: "Morocco",
  giappone: "Japan",
  norvegia: "Norway",
  belgio: "Belgium",
  svizzera: "Switzerland",
  turchia: "Turkey",
  scozia: "Scotland",
  svezia: "Sweden",
  "corea del sud": "South Korea",
  verde: "Green",
  blu: "Blue",
  nero: "Black",
  bianco: "White",
  rossa: "Red",
  rosso: "Red",
  giallo: "Yellow",
  rosa: "Pink",
  azzurro: "Sky blue",
  nera: "Black",
  bianca: "White",
  gialla: "Yellow",
  arancione: "Orange",
  personalizzata: "Personalised",
  versione: "Version",
  speciale: "Special",
  squadre: "Teams",
  "chi siamo": "About us",
  "politica di spedizione": "Shipping policy",
  "resi e rimborsi": "Returns and refunds",
  "conformita gdpr": "GDPR compliance",
};
const pattern = new RegExp(
  "\\b(?:" +
    Object.keys(terms)
      .sort((a, b) => b.length - a.length)
      .join("|") +
    ")\\b",
  "gi",
);

export function englishTitle(title: string) {
  const translation = translations.get(title);
  if (translation) return translation;
  return title
    .replace(/perù/gi, "Peru")
    .replace(/rep\. dem\. congo/gi, "DR Congo")
    .replace(pattern, (word) => terms[word.toLowerCase()])
    .replace(/^Training Short (.+)$/i, "$1 Training Shorts")
    .replace(/^(?:Shirt|Football shirt) (.+?) (Home|Away|Third) (\d{2,4}\/\d{2,4})$/i, "$1 $2 Shirt $3")
    .replace(/^Kids’ football kit (.+?) (Home|Away|Third) (\d{2,4}\/\d{2,4})$/i, "$1 Kids’ $2 Kit $3")
    .replace(
      /\b(Kids’ (?:football )?(?:kit|shirt)) (Home|Away|Third)\b/gi,
      (_, item: string, style: string) => item.replace("Kids’ ", "Kids’ " + style + " "),
    )
    .replace(/^(Shirt|Kit) (.+?) (Men’s|Women’s) (Home|Away|Third)(.*)$/i, "$3 $2 $4 $1$5")
    .replace(/\b(?:replica|ufficial[ei]|official)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const englishOffer = "Free shipping and free customization.";

export function collectionSeo(name: string, team = false) {
  const label = englishTitle(name);
  const title = team ? label + " football shirts" : label;
  const intro = `Browse the ${label} collection and find your size. ${englishOffer}`;
  return { title, intro, description: intro };
}

export function productDescription(title: string) {
  return `Shop ${englishTitle(title)} at 2TSKits. ${englishOffer}`;
}
