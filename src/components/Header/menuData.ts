import type { MenuItem } from "./types";

// Ordered by what people search for: teams first (Google IT volume and site search),
// leagues grouped together because "maglie <league>" is rarely searched.
// Blog and contacts are repeated here because infinite scroll keeps the footer out of reach.
export const menuData: MenuItem[] = [
  {
    title: "SHOP",
    path: "/shop",
  },
  {
    title: "SQUADRE",
    submenu: [
      { title: "Juventus", path: "/squadre/juventus" },
      { title: "Milan", path: "/squadre/milan" },
      { title: "Inter", path: "/squadre/inter" },
      { title: "Napoli", path: "/squadre/napoli" },
      { title: "Roma", path: "/squadre/roma" },
      { title: "Barcellona", path: "/squadre/barcellona" },
      { title: "Real Madrid", path: "/squadre/real-madrid" },
      { title: "Bayern Monaco", path: "/squadre/bayern-monaco" },
      { title: "Tutte le Squadre", path: "/squadre" },
    ],
  },
  {
    title: "CAMPIONATI",
    submenu: [
      { title: "Serie A", path: "/categories/serie-a" },
      { title: "Premier League", path: "/categories/premier-league" },
      { title: "La Liga", path: "/categories/la-liga" },
      { title: "Bundesliga", path: "/categories/bundesliga" },
      { title: "Ligue 1", path: "/categories/ligue-1" },
      { title: "Altri Campionati", path: "/categories/altri-campionati" },
    ],
  },
  {
    title: "NAZIONALI",
    submenu: [
      { title: "Italia", path: "/categories/italia" },
      { title: "Mondiali 2026", path: "/categories/world-cup-2026" },
      { title: "Tutte le Nazionali", path: "/categories/nazionali" },
    ],
  },
  {
    title: "BAMBINO",
    path: "/categories/completini-bambino",
  },
  {
    title: "TUTE & TRAINING",
    submenu: [
      // The tracksuits live in "completi-lunghi"; the "tute" category only holds a handful
      { title: "Tute", path: "/categories/completi-lunghi" },
      { title: "Giacche", path: "/categories/giacche" },
      { title: "Kit Allenamento", path: "/categories/set-training-kit" },
      { title: "Short da Allenamento", path: "/categories/completi-corti" },
    ],
  },
  {
    title: "RETRO & SPECIAL",
    submenu: [
      { title: "Maglie Retro", path: "/categories/retro" },
      { title: "Edizioni Speciali", path: "/categories/special-edition" },
      { title: "2TSKits x Corteiz", path: "/categories/2tskits-x-corteiz" },
      { title: "2TSKits x Stüssy", path: "/categories/2tskits-x-stussy" },
      { title: "2TSKits x Hello Kitty", path: "/categories/2tskits-x-hello-kitty" },
    ],
  },
  {
    title: "BLOG",
    path: "/blog",
  },
  {
    title: "CONTATTI",
    path: "/contact",
  },
];
