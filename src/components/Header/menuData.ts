import type { Copy, Locale } from "@/i18n/messages";
import { SEASON_COLLECTION } from "../../utils/seasonCollection";
import type { MenuGroup, MenuItem, MenuLink } from "./types";

export const getMenuData = (copy: Copy): MenuItem[] => [
  { title: "Shop", path: "/shop" },
  { title: copy.seasonCollection, path: `/categories/${SEASON_COLLECTION}`, featured: true },
  { title: "Serie A", path: "/categories/serie-a" },
  { title: "Retro", path: "/categories/retro" },
  { title: copy.kids, path: "/categories/completini-bambino" },
  {
    title: copy.navTeamsLeagues,
    group: "teams",
    submenu: [
      { title: "Premier League", path: "/categories/premier-league" },
      { title: "La Liga", path: "/categories/la-liga" },
      { title: "Bundesliga", path: "/categories/bundesliga" },
      { title: "Ligue 1", path: "/categories/ligue-1" },
      { title: copy.otherLeagues, path: "/categories/altri-campionati" },
    ],
  },
  {
    title: copy.navNationalTeams,
    group: "national",
    submenu: [
      { title: copy.italy, path: "/categories/italia" },
      { title: copy.navBrazil, path: "/categories/nazionali?squadra=brasile" },
      { title: copy.navSpain, path: "/categories/nazionali?squadra=spagna" },
      { title: copy.label2026WorldCup, path: "/categories/world-cup-2026" },
      { title: copy.allNationalTeams, path: "/categories/nazionali" },
    ],
  },
  {
    title: copy.navOtherCollections,
    group: "other",
    submenu: [
      { title: copy.specialEditions, path: "/categories/special-edition" },
      { title: copy.tracksuits, path: "/categories/completi-lunghi" },
      { title: copy.jackets, path: "/categories/giacche" },
      { title: copy.trainingKits, path: "/categories/set-training-kit" },
      { title: copy.trainingShorts, path: "/categories/completi-corti" },
      { title: "2TSKits x Corteiz", path: "/categories/2tskits-x-corteiz" },
      { title: "2TSKits x Stüssy", path: "/categories/2tskits-x-stussy" },
      { title: "2TSKits x Hello Kitty", path: "/categories/2tskits-x-hello-kitty" },
    ],
  },
];

export function getHelpMenu(copy: Copy, locale: Locale): MenuGroup {
  const submenu: MenuLink[] = [
    { title: "FAQ", path: "/faq" },
    { title: copy.navContact, path: "/contact" },
  ];
  if (locale === "it") submenu.push({ title: "Blog", path: "/blog" });
  return { title: copy.navHelp, group: "help", submenu };
}
