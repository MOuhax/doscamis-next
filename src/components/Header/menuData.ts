import type { Copy } from "@/i18n/messages";
import type { MenuItem } from "./types";

// Ordered by what people search for: teams first (Google IT volume and site search),
// leagues grouped together because "maglie <league>" is rarely searched.
// Blog and contacts are repeated here because infinite scroll keeps the footer out of reach.
export const getMenuData = (copy: Copy): MenuItem[] => [
  {
    title: "SHOP",
    path: "/shop",
  },
  {
    title: copy.navTeams,
    submenu: [
      { title: "Juventus", path: "/squadre/juventus" },
      { title: "Milan", path: "/squadre/milan" },
      { title: "Inter", path: "/squadre/inter" },
      { title: "Napoli", path: "/squadre/napoli" },
      { title: "Roma", path: "/squadre/roma" },
      { title: copy.barcelona, path: "/squadre/barcellona" },
      { title: "Real Madrid", path: "/squadre/real-madrid" },
      { title: copy.bayernMunich, path: "/squadre/bayern-monaco" },
      { title: copy.allTeams, path: "/squadre" },
    ],
  },
  {
    title: copy.navLeagues,
    submenu: [
      { title: "Serie A", path: "/categories/serie-a" },
      { title: "Premier League", path: "/categories/premier-league" },
      { title: "La Liga", path: "/categories/la-liga" },
      { title: "Bundesliga", path: "/categories/bundesliga" },
      { title: "Ligue 1", path: "/categories/ligue-1" },
      { title: copy.otherLeagues, path: "/categories/altri-campionati" },
    ],
  },
  {
    title: copy.navNationalTeams,
    submenu: [
      { title: copy.italy, path: "/categories/italia" },
      { title: copy.label2026WorldCup, path: "/categories/world-cup-2026" },
      { title: copy.allNationalTeams, path: "/categories/nazionali" },
    ],
  },
  {
    title: copy.navKids,
    path: "/categories/completini-bambino",
  },
  {
    title: copy.navTraining,
    submenu: [
      // The tracksuits live in "completi-lunghi"; the "tute" category only holds a handful
      { title: copy.tracksuits, path: "/categories/completi-lunghi" },
      { title: copy.jackets, path: "/categories/giacche" },
      { title: copy.trainingKits, path: "/categories/set-training-kit" },
      { title: copy.trainingShorts, path: "/categories/completi-corti" },
    ],
  },
  {
    title: "RETRO & SPECIAL",
    submenu: [
      { title: copy.retroShirts, path: "/categories/retro" },
      { title: copy.specialEditions, path: "/categories/special-edition" },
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
    title: copy.navContact,
    path: "/contact",
  },
];
