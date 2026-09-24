import type { MenuItem } from "./types";

export const menuData: MenuItem[] = [
  {
    title: "SHOP",
    path: "/shop",
  },
  {
    title: "SERIE A",
    path: "/categories/serie-a",
  },
  {
    title: "PREMIER LEAGUE",
    path: "/categories/premier-league",
  },
  {
    title: "ALTRE LEGHE",
    submenu: [
      { title: "La Liga", path: "/categories/la-liga" },
      { title: "Bundesliga", path: "/categories/bundesliga" },
      { title: "Ligue 1", path: "/categories/ligue-1" },
      { title: "Eredivisie", path: "/categories/eredivisie" },
      { title: "Altri Campionati", path: "/categories/altri-campionati" },
    ],
  },
  {
    title: "NAZIONALI",
    submenu: [
      { title: "Italia", path: "/categories/italia" },
      { title: "World Cup 2026", path: "/categories/world-cup-2026" },
      { title: "Europei", path: "/categories/europei" },
      { title: "Tutte le Nazionali", path: "/categories/nazionali" },
    ],
  },
  {
    title: "BAMBINO",
    path: "/categories/completini-bambino",
  },
  {
    title: "RETRO & SPECIAL",
    submenu: [
      { title: "Maglie Retro", path: "/categories/retro" },
      { title: "Edizioni Speciali", path: "/categories/special-edition" },
      { title: "2TSKits x Brands", path: "/categories/2tskits-x-brands" },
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
