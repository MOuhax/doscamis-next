import { spanishOffer, spanishTitle } from "../i18n/catalogue";

// The catalogue shares these names between languages, including the header,
// team directory and filter rail. Translate only when displaying a name.
const DISPLAY_NAMES: Record<string, string> = {
  Barcelona: "Barcellona",
  Atlético: "Atlético Madrid",
  "Man United": "Manchester United",
  "Man City": "Manchester City",
  Bayern: "Bayern Monaco",
  Dortmund: "Borussia Dortmund",
};

export const getTeamDisplayName = (club: string) => DISPLAY_NAMES[club] ?? club;

const highlights: Record<string, string> = {
  Inter: "Descubre las clásicas rayas negras y azules del Inter, las equipaciones alternativas, las camisetas retro y los chándales.",
  Juventus: "Elige entre la camiseta de rayas blancas y negras de la Juventus, las equipaciones alternativas, los modelos retro y los conjuntos de entrenamiento.",
  Milan: "Explora la primera equipación rojinegra del Milan, los diseños retro que marcaron la historia del club y las ediciones especiales.",
  Napoli: "Encuentra la camiseta azul celeste del Nápoles junto a las equipaciones alternativas, los diseños retro y la ropa de entrenamiento.",
  Roma: "Descubre los colores clásicos de la Roma, las equipaciones de visitante, los modelos retro y los conjuntos de entrenamiento.",
  Lazio: "Explora la camiseta celeste de la Lazio y las ediciones de temporadas anteriores, incluida la del 125.º aniversario.",
  Barcelona: "Descubre la camiseta azulgrana del Barça, la segunda y la tercera equipación, las colaboraciones especiales y los modelos retro.",
  "Real Madrid": "Encuentra la clásica camiseta blanca del Real Madrid, la segunda y la tercera equipación y los diseños retro del club.",
  PSG: "Explora las tres equipaciones del Paris Saint-Germain y las ediciones especiales del club parisino.",
  Arsenal: "Descubre las camisetas del Arsenal, los conjuntos infantiles, los chándales y los modelos de entrenamiento de los Gunners.",
  Bayern: "Encuentra las equipaciones del Bayern de Múnich de las últimas temporadas, los conjuntos infantiles y las camisetas de portero.",
  Liverpool: "Descubre la camiseta roja del Liverpool, la segunda equipación, los modelos de manga larga y los conjuntos infantiles de los Reds.",
};

export function getTeamSeo(club: string) {
  const name = spanishTitle(getTeamDisplayName(club));
  const article = ["Juventus", "Lazio", "Roma", "Real Sociedad", "Fiorentina"].includes(club) ? "de la" : "del";
  const title = `Camisetas ${article} ${name}`;
  const summary = highlights[club] ?? `Descubre las camisetas ${article} ${name} disponibles en DosCamis.`;
  return {
    title,
    description: `${title}. Elige tu modelo y añade nombre y dorsal. ${spanishOffer}`,
    intro: `${summary} Elige tu talla y personaliza la camiseta con tu nombre y dorsal. ${spanishOffer}`,
  };
}
