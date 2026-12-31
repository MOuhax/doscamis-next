import { spanishOffer, spanishTitle } from "../i18n/catalogue";

// Collections with fewer active products are thin pages: noindex and left out of the sitemap
export const MIN_INDEXABLE_PRODUCTS = 3;

// Source slugs remain stable across both languages. Use curated Spanish copy
// for both the page and its metadata.
const collections: Record<string, [title: string, summary: string, detail: string]> = {
  "la-liga": [
    "Camisetas de LaLiga",
    "Descubre las camisetas del Real Madrid, el Barcelona, el Atlético de Madrid, el Athletic Club y otros equipos de LaLiga.",
    "Elige la primera, la segunda o la tercera equipación de la temporada y explora las ediciones especiales de cada club.",
  ],
  "serie-a": [
    "Camisetas de la Serie A 2026/27",
    "Encuentra camisetas del Inter, el Milan, la Juventus, el Nápoles, la Roma y otros equipos de la Serie A.",
    "Compara las tres equipaciones de esta temporada con los diseños de años anteriores y añade tu nombre, dorsal y parches.",
  ],
  "premier-league": [
    "Camisetas de la Premier League 2026/27",
    "Explora las camisetas del Arsenal, el Chelsea, el Liverpool, el Manchester City y el Manchester United.",
    "Además de las equipaciones de la liga inglesa, encontrarás ropa de entrenamiento y camisetas de otras temporadas.",
  ],
  bundesliga: [
    "Camisetas de la Bundesliga 2026/27",
    "Busca tu camiseta del Bayern de Múnich, el Borussia Dortmund, el Bayer Leverkusen y otros equipos alemanes.",
    "Descubre las equipaciones de esta temporada y las ediciones especiales de los clubes de la Bundesliga.",
  ],
  "ligue-1": [
    "Camisetas de la Ligue 1 2026/27",
    "Descubre las equipaciones del PSG, el Marsella, el Lyon, el Mónaco y otros equipos de la liga francesa.",
    "Elige tu camiseta de partido o completa el conjunto con ropa de entrenamiento.",
  ],
  "altri-campionati": [
    "Camisetas de otras ligas",
    "Explora las camisetas de la MLS, el Brasileirão, la liga portuguesa y la Eredivisie.",
    "Aquí encontrarás al Inter Miami, el Flamengo, el Corinthians, el Benfica, el Oporto y muchos otros equipos.",
  ],
  nazionali: [
    "Camisetas de selecciones de fútbol",
    "Elige tu camiseta de España, Argentina, Brasil, Francia, Alemania, Portugal, Italia y otras selecciones.",
    "Encuentra la primera y la segunda equipación de tu selección, camisetas de portero, conjuntos de entrenamiento y chándales.",
  ],
  espana: [
    "Camisetas de la selección española",
    "Elige la primera o la segunda equipación de España para adultos y niños.",
    "También encontrarás camisetas de portero, modelos retro y ropa de entrenamiento de la Roja.",
  ],
  italia: [
    "Camisetas de la selección italiana",
    "Descubre la primera equipación azul de Italia, la segunda, las camisetas retro y los conjuntos de entrenamiento.",
    "Revive momentos históricos como el Mundial de Italia 1990 y personaliza tu camiseta con nombre y dorsal.",
  ],
  "world-cup-2026": [
    "Camisetas del Mundial 2026",
    "Descubre las camisetas de España, Argentina, Brasil, Francia y otras selecciones del Mundial 2026.",
    "Encuentra las equipaciones de campo y portero del torneo disputado en Estados Unidos, Canadá y México.",
  ],
  retro: [
    "Camisetas de fútbol retro",
    "Vuelve a los años 80, 90 y 2000 con las camisetas históricas del Milan, el Inter, la Juventus, el Real Madrid, Italia y Argentina.",
    "Elige un diseño clásico para tu colección o para llevarlo a diario.",
  ],
  "special-edition": [
    "Camisetas de edición especial",
    "Descubre camisetas de edición limitada, colaboraciones y diseños especiales del Inter, el Milan, el Barcelona y Brasil.",
    "Explora las colecciones de tus equipos favoritos con marcas y artistas.",
  ],
  "set-training-kit": [
    "Conjuntos de entrenamiento de fútbol",
    "Equípate con camiseta y pantalón corto del Inter, el Milan, el Nápoles, el Barcelona, el Arsenal o el PSG.",
    "También encontrarás conjuntos de entrenamiento de selecciones.",
  ],
  tute: [
    "Chándales de fútbol",
    "Encuentra chándales del Inter, el Barcelona, el Nápoles, el Real Madrid, Argentina, Brasil e Italia.",
    "Combina chaqueta y pantalón para entrenar o para el día a día.",
  ],
  "completini-bambino": [
    "Equipaciones de fútbol para niños",
    "Encuentra conjuntos infantiles de camiseta y pantalón corto del Real Madrid, el Barcelona, el Milan, el Inter y otros equipos.",
    "Elige la talla por edad y añade el nombre y el dorsal que quieras.",
  ],
  kids: [
    "Camisetas de fútbol para niños",
    "Descubre camisetas y equipaciones infantiles de LaLiga, la Serie A, la Premier League y las selecciones.",
    "Consulta la guía de tallas y personaliza la camiseta con nombre y dorsal.",
  ],
  "completi-corti": [
    "Conjuntos de fútbol con pantalón corto",
    "Combina camiseta y pantalón corto de tu club o selección.",
    "Elige un conjunto ligero para el verano, el fútbol sala y los entrenamientos.",
  ],
  "completi-lunghi": [
    "Chándales y conjuntos largos de fútbol",
    "Descubre chándales y conjuntos de entrenamiento con pantalón largo de clubes y selecciones.",
    "Encuentra ropa para seguir entrenando en los meses de frío.",
  ],
  "player-version": [
    "Camisetas de fútbol versión jugador",
    "Encuentra camisetas de corte ajustado y tejido técnico transpirable de LaLiga, la Serie A, la Premier League y las selecciones.",
    "Compara las medidas en la guía de tallas antes de elegir tu camiseta.",
  ],
  "best-seller": [
    "Camisetas de fútbol más vendidas",
    "Descubre las camisetas de LaLiga, la Serie A, la Premier League y las selecciones que más se venden en DosCamis.",
    "También encontrarás los diseños retro y las ediciones especiales que más gustan a nuestros clientes.",
  ],
};

export function getCategorySeo(slug: string, title: string) {
  const [heading, summary, detail] = collections[slug] ?? [
    spanishTitle(title),
    `Descubre la colección «${spanishTitle(title)}» de DosCamis.`,
    "Elige tu modelo y consulta las tallas disponibles.",
  ];
  return {
    title: heading,
    description: `${summary} ${spanishOffer}`,
    intro: `${summary} ${detail} ${spanishOffer}`,
  };
}
