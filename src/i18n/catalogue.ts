import { catalogueSource, isSpanishTitle } from "./catalogueSource";
import reviewed from "./messages/catalogue.en.json";
import reviewedEs from "./messages/catalogue.es.json";

function reviewedTitles(titles: Record<string, string>) {
  return new Map(Object.entries(titles).map(([key, value]) => [key.toUpperCase(), value]));
}

const translations = reviewedTitles(reviewed);
const spanishTranslations = reviewedTitles(reviewedEs);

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
  title = catalogueSource(title);
  const translation = translations.get(title.toUpperCase());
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
  return `Shop ${englishTitle(title)} at DosCamis. ${englishOffer}`;
}

export const spanishOffer = "Envío y personalización gratis.";

// The supplier mixes Italian and English, including for different seasons of
// the same shirt. These substitutions are for presentation only.
const spanishTerms: Record<string, string> = {
  "campionati europei": "Ligas europeas", "altri campionati": "Otras ligas",
  "mondiali per club": "Mundial de Clubes", "club world cup": "Mundial de Clubes",
  "coppa del mondo": "Mundial", "world cup": "Mundial", mondiale: "Mundial", mondiali: "Mundial",
  "campione del mondo": "campeón del mundo", "badge campione mondo": "parche de campeón del mundo",
  "numero 1 mondiale": "número 1 del mundo", "coppa italia": "Copa de Italia",
  "maglie la liga": "Camisetas de LaLiga", "la liga": "LaLiga", stagione: "Temporada",
  squadre: "Equipos", nazionali: "Selecciones", nazionale: "Selección", "national teams": "Selecciones",
  italia: "Italia", italy: "Italia", francia: "Francia", france: "Francia",
  spagna: "España", spain: "España", brasile: "Brasil", brazil: "Brasil", germania: "Alemania",
  germany: "Alemania", inghilterra: "Inglaterra", england: "Inglaterra", portogallo: "Portugal",
  "paesi bassi": "Países Bajos", olanda: "Países Bajos", netherlands: "Países Bajos",
  messico: "México", mexico: "México", croazia: "Croacia", croatia: "Croacia",
  marocco: "Marruecos", morocco: "Marruecos", giappone: "Japón", japan: "Japón",
  norvegia: "Noruega", belgio: "Bélgica", belgium: "Bélgica", svizzera: "Suiza",
  turchia: "Turquía", scozia: "Escocia", scotland: "Escocia", svezia: "Suecia",
  "corea del sud": "Corea del Sur", "south korea": "Corea del Sur", islanda: "Islandia",
  "irlanda del nord": "Irlanda del Norte", "sud africa": "Sudáfrica", "sudafrica": "Sudáfrica",
  "costa d'avorio": "Costa de Marfil", "ivory coast": "Costa de Marfil",
  "repubblica ceca": "República Checa", "stati uniti": "Estados Unidos",
  "arabia saudita": "Arabia Saudí", "capo verde": "Cabo Verde", "canada": "Canadá",
  ucraina: "Ucrania", egitto: "Egipto", giamaica: "Jamaica", galles: "Gales", cile: "Chile",
  algeria: "Argelia", haiti: "Haití", panama: "Panamá", tunisia: "Túnez",
  barcellona: "Barcelona", marsiglia: "Marsella", marseille: "Marsella", siviglia: "Sevilla",
  lione: "Lyon", lipsia: "Leipzig", francoforte: "Fráncfort", lisbona: "Lisboa",
  brema: "Bremen", tolosa: "Toulouse", "bayern monaco": "Bayern de Múnich",
  "bayern munich": "Bayern de Múnich", monaco: "Mónaco", napoli: "Nápoles", porto: "Oporto",
  "atletico madrid": "Atlético de Madrid", "atlético madrid": "Atlético de Madrid",
  "athletic bilbao": "Athletic Club", "celta vigo": "Celta de Vigo",
  "cruz azul": "Cruz Azul", "stella rossa": "Estrella Roja", "ssc napoli": "Nápoles",
  "2tskits": "2TSKits", "2tskits x stussy": "2TSKits x Stüssy", "maglia autentica gara": "camiseta de partido",
  "maglia da calcio": "camiseta de fútbol", "maglia calcio": "camiseta de fútbol",
  "maglie da calcio": "camisetas de fútbol", "maglie calcio": "camisetas de fútbol",
  "maglia bambino": "camiseta infantil", "kit calcio bambino": "equipación infantil",
  "completino bambino": "equipación infantil", "completini bambino": "equipaciones infantiles",
  "kit bambino": "equipación infantil", "kit calcio": "equipación", "kids kit": "equipación infantil",
  "kids' kit": "equipación infantil", "kids' shirt": "camiseta infantil", "kids' jersey": "camiseta infantil",
  "training kit": "conjunto de entrenamiento", "training short": "pantalón corto de entrenamiento",
  "training shorts": "pantalón corto de entrenamiento", "giacca imbottita": "chaqueta acolchada",
  "giacca antivento": "cortavientos", "full zip": "con cremallera completa",
  "da allenamento": "de entrenamiento", allenamento: "de entrenamiento", training: "de entrenamiento",
  "da portiere": "de portero", portiere: "de portero", goalkeeper: "de portero", gk: "de portero",
  maglia: "camiseta", shirt: "camiseta", jersey: "camiseta", maglie: "camisetas", shirts: "camisetas",
  kit: "equipación", completo: "equipación", completino: "equipación", completi: "equipaciones",
  completini: "equipaciones", calcio: "fútbol", football: "fútbol", taglia: "talla",
  bambino: "infantil", bambini: "infantil", kids: "infantil", youth: "infantil",
  uomo: "de hombre", "men's": "de hombre", donna: "de mujer", "women's": "de mujer",
  tute: "chándales", tuta: "chándal", tracksuit: "chándal", giacche: "chaquetas",
  giacca: "chaqueta", jacket: "chaqueta", antivento: "cortavientos",
  pantaloncini: "pantalón corto", shorts: "pantalón corto", calzettoni: "medias",
  "manica lunga": "de manga larga", "maniche lunghe": "de manga larga",
  "long sleeve": "de manga larga", "long sleeves": "de manga larga",
  "manica corta": "de manga corta", "maniche corte": "de manga corta", "short sleeve": "de manga corta",
  "edizione speciale": "edición especial", "special edition": "edición especial",
  "limited edition": "edición limitada", "edizione limitata": "edición limitada",
  "player version": "versión jugador", "fan version": "versión aficionado",
  "pre-partita": "de calentamiento", "pre-match": "de calentamiento", "pre match": "de calentamiento",
  "ottobre rosa": "Octubre Rosa", "anniversario stadio": "aniversario del estadio",
  "cristo redentore": "Cristo Redentor", centenaria: "centenario", anniversario: "aniversario",
  stella: "estrella", stelle: "estrellas", anni: "años", years: "años", drago: "dragón",
  serpente: "serpiente", onda: "ola", fiamme: "llamas", aquila: "águila", ricamata: "bordada",
  floreale: "floral", altra: "alternativa", finale: "final", personalizzata: "personalizada",
  versione: "versión", speciale: "especial", player: "jugador", patch: "parche",
  nero: "negro", nera: "negra", black: "negro", bianco: "blanco", bianca: "blanca", white: "blanco",
  rosso: "rojo", rossa: "roja", red: "rojo", blu: "azul", blue: "azul", azzurro: "celeste",
  azzurra: "celeste", "sky blue": "azul cielo", "navy blue": "azul marino", navy: "azul marino",
  giallo: "amarillo", gialla: "amarilla", yellow: "amarillo", rosa: "rosa", pink: "rosa",
  viola: "morado", purple: "morado", grigio: "gris", grigia: "gris", grey: "gris", gray: "gris",
  verde: "verde", green: "verde", arancio: "naranja", arancione: "naranja", orange: "naranja",
  oro: "dorado", gold: "dorado", argento: "plateado", silver: "plateado", cream: "crema",
  "long-sleeve": "de manga larga", "short-sleeve": "de manga corta", "zip up": "con cremallera",
  "training set": "conjunto de entrenamiento", "completi calcio": "equipaciones de fútbol",
  "set allenamento": "conjunto de entrenamiento", "football shirt": "camiseta de fútbol",
  "football jersey": "camiseta de fútbol", "football shirts": "camisetas de fútbol",
  "set training kit": "conjunto de entrenamiento", "maglia gara": "camiseta de partido",
  "kit calcio bambini": "equipación infantil", "maglia bambini": "camiseta infantil",
  "maglia uomo": "camiseta de hombre", "maglia donna": "camiseta de mujer",
  "long sleeve jersey": "camiseta de manga larga", "sweatshirt": "sudadera", felpa: "sudadera",
  felpe: "sudaderas", "polo shirt": "polo", pantaloni: "pantalones", pants: "pantalones",
  corti: "cortos", corta: "corta", lunghi: "largos", lunga: "larga", imbottita: "acolchada",
  natalizia: "navideña", christmas: "de Navidad", natale: "Navidad", neon: "neón", euro: "Euro",
  taglie: "tallas", stampa: "estampación", personalizzazione: "personalización", numero: "dorsal",
  nome: "nombre", colore: "color", misura: "talla", ricamo: "bordado",
  bambina: "infantil", adulti: "adultos", adulto: "adulto",
  "dark blue": "azul oscuro", "light blue": "azul claro", "blu scuro": "azul oscuro",
  "blu chiaro": "azul claro", "blu navy": "azul marino", marrone: "marrón", brown: "marrón",
  "dark green": "verde oscuro", "light green": "verde claro", bordeaux: "burdeos",
  "verde scuro": "verde oscuro", "verde chiaro": "verde claro", celeste: "celeste",
  mint: "menta", "taglia unica": "talla única", "one size": "talla única",
};

const spanishPattern = new RegExp(
  "\\b(?:" + Object.keys(spanishTerms).sort((a, b) => b.length - a.length).join("|") + ")\\b",
  "gi",
);
const styles: Record<string, string> = {
  home: "Primera", casa: "Primera", prima: "Primera", "1st": "Primera",
  away: "Segunda", trasferta: "Segunda", seconda: "Segunda", "2nd": "Segunda",
  third: "Tercera", terza: "Tercera", "3rd": "Tercera",
  fourth: "Cuarta", quarta: "Cuarta", "4th": "Cuarta",
};
const stylePattern = new RegExp("\\b(?:" + Object.keys(styles).join("|") + ")\\b", "i");

export function spanishTitle(title: string) {
  if (isSpanishTitle(title)) return title;
  const source = title.trim().replace(/\s+/g, " ").replace(/’/g, "'");
  const exact = spanishTranslations.get(source.toUpperCase());
  if (exact) return exact;

  const style = stylePattern.exec(source);
  const edition = style && styles[style[0].toLowerCase()];
  let translated = source
    .replace(stylePattern, " ")
    .replace(/\b(?:replica|ufficial[ei]|official)\b/gi, "")
    .replace(/perù/gi, "Perú")
    .replace(/\b(\d+)°/g, "$1.º")
    .replace(/^((?:19|20)\d{2}(?:[/-](?:20)?\d{2})?|\d{2}[/-]\d{2})\s+(.+)$/, "$2 $1")
    .replace(/rep\. dem\. congo/gi, "RD del Congo")
    .replace(spanishPattern, word => spanishTerms[word.toLowerCase()])
    .replace(/\s+/g, " ")
    .replace(/^[–-]\s*|\s*[–-]$/g, "")
    .trim();

  // Imports alternate between “club + item” and “item + club”.
  translated = translated
    .replace(/^(.+?)\s+(camiseta|equipación|chaqueta|chándal|cortavientos|pantalón corto|conjunto de entrenamiento)\b/i, "$2 $1")
    .replace(/^(camiseta|equipación|chaqueta|chándal|cortavientos) (.+?) (infantil|de (?:manga (?:larga|corta)|portero|entrenamiento|calentamiento))\b/i, "$1 $3 $2")
    .replace(/^(camiseta|equipación|chaqueta) (.*?)\b(blanc|negr|roj|amarill|morad|dorad|platead)o\b/i, "$1 $2$3a")
    .replace(/^(camiseta|equipación|chaqueta) (.*?)\b(blanca|negra|roja|amarilla|morada|dorada|plateada|azul|verde|celeste|gris)\b/, "$1 $3 $2")
    .replace(/^(camiseta|equipación|chaqueta) (.*?)\b(de (?:hombre|mujer|Navidad))\b/i, "$1 $3 $2")
    .replace(/^(camiseta|equipación|chaqueta) (.+?) (\d{1,3}\.º aniversario)\b/i, "$1 $2 · $3")
    .replace(/\binfantil infantil\b/gi, "infantil")
    .replace(/\s+[–-]\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (edition) {
    if (translated.startsWith("equipación")) return edition + " " + translated;
    if (translated && !/\b(?:camiseta|chándal|chaqueta|cortavientos|pantalón|conjunto)\b/i.test(translated)) translated = "camiseta " + translated;
    translated = [translated, edition + " equipación"].filter(Boolean).join(" · ");
  }
  return translated.charAt(0).toUpperCase() + translated.slice(1);
}
